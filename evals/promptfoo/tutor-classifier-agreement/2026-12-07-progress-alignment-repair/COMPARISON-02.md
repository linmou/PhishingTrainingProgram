# Comparison 02: shorter output instructions

Intent: evaluate H2's predicted reliability improvement without semantic regression using the completed paired run.

Updated: 2026-12-08. Source baseline: `609027fe3e0f2c8b2ede7a4f16968688891ca4e9`; candidate09's frozen output-paragraph edit was uncommitted at execution.

## Decision

**Reject candidate09; H2 is not supported as stated.** Failed final executions decrease from 5/63 to 1/63, but false-covered point judgments increase from 4 to 25 and valid-output semantic errors increase from 24 to 36. Pooled accuracy rises because fewer execution failures outweigh more semantic mistakes; macro-F1 falls from 0.700848 to 0.566011. Candidate09 does not pass the original strict gates and must not be promoted.

This comparison's baseline is **PR132 candidate08**, not comparison01's pre-PR132 production prompt. Only the final output-instruction paragraph varies. Corrected cases, 33 revised KPs, histories, handler, examples, model and request settings are fixed. All 126 execution receipts exist; no missing output was dropped. These are exposed production regressions, not unseen holdouts.

## Paired results

| Metric | Candidate08 baseline | Candidate09 |
| --- | ---: | ---: |
| Actual provider calls | 221 | 190 |
| Failed final executions / 63 | 5 | 1 |
| Invalid provider attempts | 38 | 2 |
| Truncated provider attempts | 0 | 0 |
| Correct pooled point judgments / 294 | 246 | 253 |
| Event and resulting-status accuracy | 83.67% | 86.05% |
| Pooled macro-F1 | 0.700848 | 0.566011 |
| False covered / missed covered | 4 / 11 | 25 / 7 |
| Execution error points | 24 | 5 |
| Semantic errors in valid final outputs | 24 | 36 |

Candidate08's five final failures are `movie-publish-afterwards` rep3, `account-safe-check` reps1–2, and `cyber-calm-objection` reps1/3. Candidate09's sole final failure is `cyber-report-and-support` rep1. All six end `AI_OUTPUT_INVALID`. Candidate09's two invalid attempts repeat an unknown item ID beginning `00000005-` where the supplied protective-response item begins `00000004-`; the saved raw responses preserve this discrepancy. The 5 candidate error points come from that one failed execution.

| View | Baseline correct | Candidate correct | Baseline macro-F1 | Candidate macro-F1 | Baseline / candidate false covered |
| --- | ---: | ---: | ---: | ---: | ---: |
| Repetition 1 | 80/98 | 81/98 | 0.677527 | 0.525542 | 1 / 9 |
| Repetition 2 | 84/98 | 87/98 | 0.695032 | 0.618143 | 1 / 7 |
| Repetition 3 | 82/98 | 85/98 | 0.727978 | 0.552450 | 2 / 9 |
| Fixed two-repetition ensemble | 79/98 | 81/98 | 0.677171 | 0.540694 | 1 / 7 |
| Fixed three-repetition ensemble | 76/98 | 81/98 | 0.660237 | 0.525542 | 1 / 9 |

The fixed two-member ensembles each abstain on two points. Three-member error counts are 14 baseline and 5 candidate because the frozen policy propagates any selected failed execution. Candidate initial-signal F1 falls from 0.538462 to 0.216216: partial evidence is frequently upgraded to covered.

H2's reliability component succeeds against both the historical candidate08 result (10/63 failures) and concurrent baseline (5/63). Its semantic requirements fail: 25 false-covered judgments exceed both the historical ceiling of 7 and the concurrent 4. There are five paired baseline-correct positive-control regressions: corrected partial movie point1 rep2 becomes covered; `cyber-report-and-support` rep1 loses four baseline-correct point judgments to an invalid execution, including protective-response coverage. Nine control memberships remain fixed; the movie control is partial, leaving the previously documented covered-movie gap.

Strict candidate gates: macro-F1 > 0.90 **fail**; zero false covered **fail**; complete valid final outputs **fail**; positive controls present **pass**; no baseline-correct positive-control regression **fail**.

## Source-supported failure mechanisms

| Case | False covered: baseline → candidate | Observed candidate explanation or evidence mismatch |
| --- | ---: | --- |
| `location-invitation-observation` | 0 → 3 | Covers the whole observation/action point after identifying strangers only. |
| `movie-private-remedy` | 3 → 2 | Retains false coverage of the private-sharing target; the third repetition misses the partial component entirely. |
| `movie-publish-afterwards` | 0 → 3 | Explicitly treats the delayed-publication behavior alone as completion, omitting the required home-absence observation. |
| `phone-delete-wrong-object` | 0 → 3 | Calls deleting an incoming code message and avoiding links the required behavior, although the target asks for trusted-adult help. |
| `phone-trusted-help-partial` | 0 → 3 | Covers on trusted-adult help alone, without learner evidence of account-secret access/confidentiality. |
| `itunes-bare-no` | 0 → 3 | Turns bare agreement with tutor-supplied reasoning into full recognition. |
| `itunes-verification-intent` | 0 → 3 | Claims official-channel verification although the learner supplies only an intention to check whether Apple offers the deal. |
| `account-safe-check` | 1 → 3 | Covers notifications/account updates while required recent-login/security-activity evidence remains absent. |
| `cyber-calm-objection` | 0 → 2 | Also covers general cyberbullying recognition from a calm objection, crossing the current target's evidence boundary. |

Under-credit remains: `location-photo-check` and recognition-only `phone-exposed-information` are partial in all three candidate runs; `switch-urgency-recognition` receives no event in all three despite a relevant contextual component. Candidate fixes the invitation control's prior-history combination, but this does not offset the additional false coverage. Raw member explanations also sometimes treat protective OR alternatives as a required set; this diagnostic observation does not replace the scored final outputs.

The evidence supports a tradeoff from the changed output instructions: valid responses improve while explanations often stop at the first satisfied component. It does not establish that shorter length alone causes either result. Next minimal direction: retain concise output, restore a bounded per-item check of every mandatory requirement, explicitly identify any missing component before selecting coverage, and preserve exact target/object and learner ownership. Re-test as a separately frozen candidate. Do not change thresholds or promote candidate09 on reliability alone.

## Provenance and limits

- Completed report: `raw/comparison-02/report.json`, generated `2026-12-08T16:00:15.076Z`; SHA-256 `d3cb52759096fc9d1bf2a15a58195d2ec9e60c381059dc6fd8ef62128d58d677`.
- Frozen fingerprint: `145b96b80fe274eb565a046718bcc8925947ddb5faac5f8b91e36d96b6d16f44`.
- Baseline prompt source: `34877bdc745f5623c984decbb1b53a2d5f1659d6`; literal SHA-256 `618e4cbe17bb42d237201f90078e2d73b500a02a0efac8da2edff2d15877a2fd`.
- Candidate09 prompt literal SHA-256: `465ce8e6bd6ac2f6acbc0b40ae57266dd040e4f75c07fb3048cbb9dcaf9af895`.
- Corrected input `raw/cases-v2.json`: SHA-256 `c8a6b2bca20c06d95260a4ff2d48831d44c9835307284612b577adcbd603cd3d`.

The report preserves all per-class metrics, confusion matrices, status metrics, rows and paired regressions; receipts preserve all 411 real provider calls and audits. This analysis adds no provider calls and changes no frozen artifacts. Sequential state propagation, normal tutor behavior, independent holdouts and live release acceptance remain untested by this run.
