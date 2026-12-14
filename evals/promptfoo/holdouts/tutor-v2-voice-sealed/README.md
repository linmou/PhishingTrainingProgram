# tutor-v2-voice-sealed

Updated: 2026-12-14. Not yet committed.

Intent: an unseen holdout set for the voice stage (T05, T05.1, G03). It replaces `tutor-v1-sealed`, which the prompt author has seen and so no longer counts as unseen.

## Provenance

- Author: independent holdout agent (Claude subagent), 2026-12-14. Not exposed to the voice-prompt author.
- Sources: the tutor behavior specification, `evals/promptfoo/voice-stage/plan.md` and the evaluation contract. `tutor-v1-sealed/cases.json` was read for its schema only. The author did not read the voice prompt, voice-stage raw outputs or development case content.
- `cases.json` uses the same fields as `tutor-v1-sealed/cases.json`. Per-case author, date, requirement IDs and a one-line rationale for each expected label are in `provenance.json`.
- Coverage: 24 cases (12 peer, 12 adult). 18 expect tutoring and 6 expect Guard. Every case has at least two earlier tutor replies. One semantic pair: `v2-pair-post-timing`.
- Packaging: the harness reads `packaged-cases.json` (baseline system prompt and messages), which does not exist yet. Package it with the production builders after the candidate is frozen.

## Exposure status

**Sealed.** Do not show these cases, their rationales or case-level results to the voice-prompt author before the candidate is frozen. If holdout results feed back into tuning, mark the set exposed and write a replacement.
