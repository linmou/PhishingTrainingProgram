# Voice refinement harness

Intent: reproduce the full development comparison with immutable stage-one drafts and real voice/judge calls.

Updated: 2026-12-15. Source baseline: `779b93cef3e20e13a191cf88ad37982508d0560e`.

The six-iteration experiment is complete with **failed acceptance**. Iteration 5 at temperature 0.5 remains in the working tree for inspection. Read [report.md](report.md), [acceptance.json](acceptance.json), and the [independent selection review](independent-selection-review.json) for the remaining meaning and Peer-voice failures.

`prepare.cjs` verifies all 720 baseline outputs and their call/score/pair artifacts against the original c2 inventory. Each iteration freezes runtime source, requirements, calibrated rubrics, settings, harness files, and baseline supplement evidence. Run directories and provider input/output records are under ignored `raw/i1` through `raw/i6`. Resume requires matching output/request fingerprints. Model and judge retry behavior remains inherited from run 1.

`restructured.py` uses Python `difflib.SequenceMatcher` on token lists with its standard defaults. Normalization lowercases, expands common contractions, strips punctuation, removes the specified conversational connectors, and removes only leading `but`. A pass means similarity strictly below 0.80, a changed sentence count, or changed sentence order. Sentence boundaries are `.`, `!`, or `?` followed by whitespace/end (optional closing quotation mark); internal decimals and domain dots remain intact. Sentence order matches normalized sentences one-to-one, in descending similarity with a minimum 0.35, then detects an inversion in the matched indices. This makes the otherwise unspecified sentence-order clause reproducible; it is a structural diagnostic, not a semantic check.

The scorecard uses actual `guard_mode=false` for authenticity/restructuring, including protective instructions. It also reports expected/actual Guard and protective slices, all/expected/actual tutoring opening distributions, and joint meaning/style passes. Guard text identity is byte equality. Semantic acceptance additionally requires the independent review record; a numeric summary alone never declares acceptance.

From the repository root, replacing `i1` with the intended fresh iteration:

```sh
rtk proxy env VOICE_ITERATION=i1 node evals/promptfoo/voice-stage/2026-12-14-voice-iterations-2/prepare.cjs
rtk proxy env VOICE_ITERATION=i1 node evals/promptfoo/voice-stage/2026-12-14-voice-iterations-2/harness.test.cjs
rtk proxy python3 -m unittest discover -s evals/promptfoo/voice-stage/2026-12-14-voice-iterations-2 -p 'test_restructured.py' -v
rtk proxy env VOICE_ITERATION=i1 node evals/promptfoo/voice-stage/2026-12-14-voice-iterations-2/run.cjs candidate --num-workers 24
rtk proxy env VOICE_ITERATION=i1 node evals/promptfoo/voice-stage/2026-12-14-voice-iterations-2/run.cjs score --num-workers 24
rtk proxy env VOICE_ITERATION=i1 node evals/promptfoo/voice-stage/2026-12-14-voice-iterations-2/summarize.cjs
```

`verify-types.cjs final` executes the requested TypeScript CLI and compares its diagnostics against HEAD using a read-only compiler-host overlay.
