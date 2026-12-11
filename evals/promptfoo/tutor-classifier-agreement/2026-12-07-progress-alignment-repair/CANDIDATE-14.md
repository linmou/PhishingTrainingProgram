# Context and exact-requirement repair

Intent: retain the short-answer recovery without restoring unsupported whole-point credit.

Updated: 2026-12-09. Source baseline: `aca43cda`. Candidate12 and candidate13 each scored 26/27 on the same six-case screen, with different remaining errors.

Candidate14 keeps candidate12's evidence-boundary insert. Relative to candidate13, its output instruction preserves contextual proposition reconstruction but restores the explicit actual-requirement/owned-quote/missing-component sequence, and clarifies that different consequences cannot substitute for the specified relationship. This is a proposed repair, not proof of why earlier outputs changed. Exact delta is CANDIDATE-14-PATCH.json against the immutable candidate08 snapshot.

Use unchanged screen-replay.cjs, six complete histories and inventories, unchanged reference labels, qwen3.8-flash settings and actual three-member classifier. Saved model-01 candidate repetition1 is the baseline; candidates12/13 are secondary saved comparisons. No new baseline or judge API calls. One repetition: 18 initial requests, maximum36 including normal repairs, in raw/screen-14. Prior screens spent36 total; maximum cumulative after this screen is72. No larger run is automatic.

Pass only with 27/27 reference decisions correct, every output valid, no false coverage and no regression against either previous screen's correct judgments. Failures stay in denominators. This is exposed development tuning, not generalization or release acceptance. An independent audit must verify only prompt instructions change and the retained contextualization does not invent learner evidence. Commands are the existing freeze/run/report CLI with candidate14 patch/plan/review and raw/screen-14 paths.
