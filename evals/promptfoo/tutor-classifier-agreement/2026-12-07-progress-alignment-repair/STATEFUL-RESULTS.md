# Stateful classifier diagnostic results

Intent: preserve sequential event/state errors, provider failures and dependent skips without replacing actual progress with expected progress.

Updated: 2026-12-08. Prompt source: immutable comparison-04 candidate08/candidate11 arms. Tutor Iteration 5 was subsequently committed as `6c7b26f1838510f0a43b95a2c2ddbb3a3231421c`; that later commit is not the stateful execution source.

**Reject H6.** Candidate11 improves pooled event/state counts modestly but has two invalid final turns, five dependent skips and six missed-covered states. Neither arm completes the exact-correctness diagnostic.

## Coverage and results

Four scripted synthetic sequences contain 13 evaluated turns and 61 item judgments per repetition/arm. Two arms × three repetitions yield 78 planned turn slots and 366 item judgments. All 78 receipts exist, including explicit failed and skipped receipts. This tests actual propagated classifier state with the production reducer; it is not observed human dialogue, a pristine prompt-blind holdout or hosted persistence verification.

| Metric | Candidate08 | Candidate11 |
| --- | ---: | ---: |
| Planned turn slots | 39 | 39 |
| Valid turns / failed turns / dependent skips | 31 / 3 / 5 | 32 / 2 / 5 |
| Real provider calls | 106 | 110 |
| Correct raw-majority event judgments / 183 | 135 (73.77%) | 141 (77.05%) |
| Correct resulting-state judgments / 183 | 127 (69.40%) | 132 (72.13%) |
| Unavailable item judgments, retained in denominator | 40 | 35 |
| False covered / missed covered among available states | 0 / 0 | 0 / 6 |
| Items evaluated after prior state divergence | 9 | 12 |

Zero observed false-covered states does not establish complete correctness: unavailable states are not counted as correct or as covered/missed-covered classifications. Baseline failures are three `AI_OUTPUT_INVALID`; candidate has one `AI_OUTPUT_INVALID` and one `AI_OUTPUT_TRUNCATED`. Once a turn fails, dependent turns remain skipped rather than resetting to gold.

| Repetition | Baseline event/state correct / 61; unavailable | Candidate event/state correct / 61; unavailable |
| --- | --- | --- |
| 1 | 29 / 29; 30 | 56 / 50; 0 |
| 2 | 58 / 53; 0 | 26 / 26; 35 |
| 3 | 48 / 45; 10 | 59 / 56; 0 |

## Failure mechanisms and cascades

- In candidate `stateful-01`, repetition 1, `s01-m02`, items 1 and 3 receive initial_signal instead of demonstrated_understanding. Subsequent correct no_change events preserve those incorrect partial states at `s01-m04` and `s01-m05`, producing six missed-covered state judgments from two initial under-credit errors.
- Both arms repeatedly omit the initial_signal for item5's saved-number observation. Later no_change events can be event-correct while the accumulated item5 state remains wrong. This explains why event and state accuracy must remain separate.
- Candidate `stateful-03`, repetition 1, `s03-m02`, item3 emits contradiction where no_change is expected. The reducer keeps the pending state, so state agreement alone would hide that semantic event error. The report retains the raw event failure.
- Baseline `stateful-01`, repetition 1, `s01-m04` invents a KP5 item ID with prefix `00000005` instead of the supplied `00000004`; the first member's repair repeats that ID. Candidate `stateful-01`, repetition 2, `s01-m02` includes a paraphrased evidence quotation rather than the exact learner substring. These are distinct copying/validation failures, not proof of a history-anchor failure.
- Candidate `stateful-03`, repetition 2, `s03-m01` has two valid member outputs but a truncated third member; the final handler fails and its later dependent turns are skipped. The present handler contract is preserved by this diagnostic.

These observations motivate separating semantic omissions, exact identifier/quote validity and whole-handler failure behavior before choosing another repair. They do not justify altering gold, accepting partial member results, or increasing a token budget without a separately declared experiment.

## Provenance and limits

Commands 17–19 in [experiment_log.md](experiment_log.md) ran as preregistered, exit 0. Frozen artifact created `2026-12-08T19:21:22.772Z`; receipt bounds `2026-12-08T19:21:33.466Z`–`2026-12-08T19:23:23.482Z`; report generated `2026-12-08T19:23:51.609Z`. Exact process start/exit times are not inferred from these fields.

- Frozen fingerprint: `1dae7a8963d468a8e146116bcf10adbe0e9f4f3507f98f32a743635008c81dec`.
- Frozen file SHA-256: `dfe4f097e168bcf2fc666111a786aff14d26249cbca82c2ec0ca4e3103ef3783`.
- Report SHA-256: `db4abf3109b7bc22f0d4b88b968d65e9023d39fade4df5182092deab6b707642`.
- [raw/manifest.json](raw/manifest.json) stateful_01 inventory: 81 files, 22,267,819 bytes, SHA-256 `65259a370ac7daa4a1147331023f317f4c68ba2acc39c06c7c69bc3f4ccd9fc8` under the recorded sorted per-file hash/size/path definition.

Only two scenario inventories and the four authored sequences are tested. The author disclosed limited prompt-rule exposure. Assessment-pass/fail, spontaneous transfer, all-production accuracy, independent unseen cases, complete learner/tutor trajectories and release acceptance remain open.
