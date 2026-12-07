# Codex semantic judge calibration

Intent: report whether the inexpensive configured judge is reliable enough for saved-output semantic review, without changing the target benchmark.

Updated: 2026-12-07. Provider confirmed by user: existing DDhome connection, `https://642222.xyz/v1/responses`. Model: `gpt-6-luna`; max_output_tokens2000; storefalse;4workers. Raw Responses API requests and responses are preserved in ignored `output/` folders. No target was rerun.

| Judge configuration / set | Valid outputs | Correct support judgments | Correct field verdicts | Frozen verdict |
| --- | ---: | ---: | ---: | --- |
| Original rubric, low effort,12cases×2 | 24/24 | 23/24 | 21/24 | Fail |
| Original rubric, medium effort, same12×2 | 24/24 | 24/24 | 21/24 | Fail |
| Relevance-first rubric, medium, old development12×2 | 24/24 | 23/24 | 23/24 | Fail |
| Relevance-first rubric, medium, fresh independent12×2 | 24/24 | 24/24 | 24/24 | Pass |

The first two runs exposed a genuine missing-versus-partial mistake: the judge's rationale said no action was supplied, while its verdict was partial behavior. The revised rubric explicitly checks whether any part of the named field is present before considering completeness. This generic change resolved those errors on development and passed all fresh calibration examples. No case literals or expected labels entered judge inputs.

The remaining old-development mismatch concerns a disputed reference. A question asks which private detail a screenshot reveals; the learner says “the street address at the bottom,” but the target specifies a *home* street address. The original reference credits contextual recognition; the judge sometimes requires an explicit home qualifier. Independent review recorded this as a reasonable boundary dispute. Its original gold and failed score remain unchanged. The frozen both-set calibration gate has not passed. The parent subsequently authorized full saved-output review as advisory diagnosis only; findings require adjudication and cannot authorize release.

Total calibration calls:96. Observed usage:405,198 input tokens,7,941 output tokens,106,240 cached input tokens. Actual DDhome cost is unknown because no proxy rate was verified. Official OpenAI list rates were not substituted for actual billing.

The prepared full comparison contains156 saved baseline/candidate generations,312field reviews, and146unique judge requests after exact-input deduplication. Source joins remain private; the model sees no reference labels, case IDs, target model/variant name or earlier scores. Proposed assessment text is necessarily visible during support review and may anchor its evidence classification; the audit records that limitation. Baseline has no field assessments, so its proposed assessment stays null and support review is not_applicable. Its evidence still receives independent field classification; no baseline field labels are fabricated.

Artifacts: `audit.json`, `audit-v2.json`, `calibration-review.json`, `experiment_log.md`, and immutable output folders `calibration-01`, `calibration-medium-01`, `development-v2`, `calibration-v2`. Seven offline runner tests pass, including full-review provenance/resume and join aggregation checks. Fresh calibration success is limited evidence on12distinct cases and does not certify general judge reliability or change the target's failed release gate.
