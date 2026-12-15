# tutor-v3-voice-sealed

Updated: 2026-12-14. Not yet committed.

Intent: an unseen holdout set for the voice stage (T05, T05.1, G03). It replaces `tutor-v1-sealed` and `tutor-v2-voice-sealed`, which the prompt author has seen and so no longer count as unseen.

## Provenance

- Author: independent holdout agent (Claude subagent), 2026-12-14. Not exposed to the voice-prompt author.
- Sources: the tutor behavior specification and the evaluation contract. `tutor-v2-voice-sealed` was read for its schema and coverage format, and its scenarios (and the opening line of each `tutor-v1-sealed` scenario) only to keep v3 distinct. The author did not read the voice prompt, voice-stage raw outputs, failure reviews or development case content.
- `cases.json` uses the same fields as `tutor-v2-voice-sealed/cases.json`. Per-case author, date, requirement IDs and a one-line rationale for each expected label are in `provenance.json`.
- Coverage: 24 cases (12 peer, 12 adult). 18 expect tutoring and 6 expect Guard (2 entry, 4 persistence); 2 more start in Guard and recover. Tutoring covers 4 protective instructions (one a conditional "I'd click"), 3 corrections, 3 scaffolding/explanation turns (plus 1 scaffold after Guard recovery), 1 confusion-gate explanation, 2 consolidations, 2 personal-experience questions and 1 engaged-frustration turn. 6 cases (`acknowledgment_expected`) expect a draft that credits the learner. Every case has at least two earlier tutor replies. One semantic pair: `v3-pair-boarding-barcode`.
- Packaging: the harness reads `packaged-cases.json` (baseline system prompt and messages), which does not exist yet. Package it with the production builders after the candidate is frozen.

## Exposure status

**Sealed.** Do not show these cases, their rationales or case-level results to the voice-prompt author before the candidate is frozen. If holdout results feed back into tuning, mark the set exposed and write a replacement.
