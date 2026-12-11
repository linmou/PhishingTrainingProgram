# Jev probability threshold for KP coverage

Intent: test whether replacing categorical coverage events with Jev's calibrated yes/no probability plus a tuned threshold gives more reliable Covered decisions than candidate08 + qwen3.8-flash.

Updated: 2026-12-10. Worktree base: `c2534c91` (branch `exp/jev-coverage-threshold`). Harness SHA-256 prefix `a6633cba4be7862b`.

## Result

**Not better than the saved qwen decisions. The threshold mostly decides contested reference labels.**

Panel: 21 production-derived turns, 98 KP decisions, **only 8 Covered references**. Labelling everything "not Covered" already scores 90/98.

| Panel (98 decisions) | Correct | False Covered | Missed Covered |
|---|---:|---:|---:|
| Jev, frozen threshold 0.81 (fewest errors on panel) | 91 | 0 | 7 |
| Jev, threshold 0.85 | 90 | 0 | 8 |
| Jev, threshold 0.70 | 91 | 2 | 5 |
| Jev, leave-one-case-out threshold (honest estimate) | 88 | 2 | 8 |
| candidate08 + qwen3.8, 4 saved runs | 87–92 | 2–4 | 2–3 |

- Ranking quality is weak: AUC 0.77. Mean probability is 0.48 for Covered references, 0.29 for partial and 0.21 for no event.
- Repetitions are nearly deterministic: largest deviation from the 3-run mean is 0.07.
- Holdout (6 synthetic cases, 28 decisions, 2 Covered): Jev at 0.81 gets 28/28, and so does candidate08 + qwen3.8. These cases are too easy to separate the two methods.

## Why

The Covered references Jev scores lowest are lenient, context-dependent labels:

- the learner names one of several alternative actions (cyber KP5: "report it", p = 0.02);
- the learner gives a behavior-only answer where the KP also lists an observation (Nintendo KP5: "go to nintendos actual site", p = 0.20);
- the evidence is a short reply that relies on earlier turns (location photo KP2: "any defining charecteristics", p = 0.24).

The references are not consistent on behavior-only answers. Nintendo KP5 is labelled Covered without the observation, but Movie KP2 "afterwards" is labelled partial for the same omission. Jev gives them 0.20 and 0.77 respectively, the opposite of the labels. Whether alternatives and implied observations count is still undecided. No threshold resolves that.

## Design

- Changed factor: Jev `noul` probability per KP replaces the categorical classifier event. Covered means mean probability ≥ threshold.
- Fixed: the revised KPs, cases and reference labels from `2026-12-09-kp-refinement-effect` (panel) and `holdout-attribution-01` (holdout). The comparators are saved candidate08 + qwen3.8 runs, with errors counted as wrong.
- Jev input: scenario post, conversation with speaker roles only (no IDs), latest learner message, and one holistic statement per KP. Exact wording is in `jev.cjs` (`STATEMENT`, `CRITERIA`) and in every saved request.
- Threshold rule, fixed before scoring: fewest binary errors on the panel, with ties going to the higher threshold. It was frozen to `threshold.json` before any holdout call.
- Calls: 82 to `jev-latest` (served as `jev-1.14.0`). That is 1 smoke call (not saved), 63 panel and 18 holdout. Usage: 120,492 input and 7,128 output tokens for the saved calls.

## Evidence and reproduction

- `results-panel.json`, `results-holdout.json`: every row's probabilities, the full threshold curve, comparators and leave-one-case-out results.
- `raw/`: ignored; exact requests, responses and run logs.
- `jev.test.cjs`: 6 offline tests covering anonymisation, error denominators, threshold ties and leave-one-case-out isolation.

```sh
node --test jev.test.cjs
node jev.cjs run --set panel --reps 3 --num-workers 4
node jev.cjs score --set panel --freeze
node jev.cjs run --set holdout --reps 3 --num-workers 4
node jev.cjs score --set holdout
```
