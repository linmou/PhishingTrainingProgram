# Context-first evidence summary

Intent: fix the remaining short-answer under-credit while preserving candidate12's corrected false-credit decisions.

Updated: 2026-12-08. Source baseline: `f7e5e8aa`; candidate12 result is in raw/screen-12/report.json.

Candidate12 corrected both false-covered targets and preserved controls in 18 provider calls, but all three photo-check votes still described the learner's answer as an isolated vague fragment. The exact requests contain the preceding tutor question and earlier learner observation. Candidate13 retains candidate12's insert and changes one existing output-instruction sentence: state the question-plus-answer's contextual proposition first, then summarize earlier learner evidence and judge actual requirements. This remains a brief evidence summary, not a demand for internal deliberation, a new response field, or an Edge/SQL coverage calculation.

Reuse screen-replay.cjs unchanged, the same six full-inventory cases, model-01 candidate repetition1 baseline, references and qwen3.8 settings. One repetition and three production votes per case: 18 initial requests, at most 36 with repair, saved in raw/screen-13. Zero new baseline or semantic-judge API calls. Do not rerun candidate12. Both corrected targets must remain correct, photo-check must become correct, and no baseline-correct point may regress; all outputs must validate. Compare against candidate12 as a saved secondary diagnostic. This is exposed tuning, not holdout or production acceptance.

Exact CLI uses the existing freeze/run/report commands with CANDIDATE-13-PATCH.json, this plan, CANDIDATE-13-REVIEW.md and raw/screen-13 paths. Stop for saved-output review after this screen rather than automatically launching the full suite. Independent review must verify the new sentence does not invent learner meaning or discard the existing attribution and whole-target requirements. The actual maximum budget across the completed candidate12 run and this planned run is 54 requests (18 already used plus at most 36), excluding delegated agent work.
