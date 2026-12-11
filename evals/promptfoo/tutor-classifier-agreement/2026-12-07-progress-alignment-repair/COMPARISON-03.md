# Comparison 03: contextual and item-specific evidence

Intent: assess candidate10 against candidate08 and identify the smallest evidence-supported repair.

Updated: 2026-12-08. Source baseline: `73200c122f9400c127f4b3f6cc38b073ae7c5027`, plus the frozen candidate10 prompt change.

## Decision

**Reject candidate10.** This tests H3 in the **progress-alignment-repair experiment**; it is distinct from H3 in the earlier cooperation experiment. Valid-output semantic errors decrease, but failed executions nearly double, false coverage increases and positive controls regress. The small macro-F1 improvement does not satisfy the unchanged acceptance gates.

The only varied factor is candidate10's contextual, item-specific evidence paragraph, replacing candidate08's third ASSESS MEANING paragraph. Output instructions and mapping remain candidate08's. Both arms use the same corrected 21 cases/98 targets, full inventories and history, handler, three repetitions and provider settings. All 126 receipts exist. Analysis adds no provider calls.

## Completed paired results

| Metric | Candidate08 baseline | Candidate10 |
| --- | ---: | ---: |
| Real provider calls | 217 | 208 |
| Failed final executions / 63 | 6 | 11 |
| Invalid / truncated provider attempts | 36 / 0 | 27 / 4 |
| Correct pooled points / 294 | 232 | 213 |
| Event and resulting-status accuracy | 78.91% | 72.45% |
| Pooled macro-F1 | 0.567222 | 0.580796 |
| False covered / missed covered | 8 / 15 | 9 / 14 |
| Execution error points | 28 | 55 |
| Semantic errors / valid-output points | 34 / 266 | 26 / 239 |
| Valid-output semantic error rate | 12.78% | 10.88% |

The semantic diagnostic excludes error points only to explain the failure mechanism; acceptance metrics retain all 294 points. Different valid-output subsets prevent treating the conditional improvement as a standalone causal estimate of semantic quality. Candidate's eleven failed executions comprise eight `AI_OUTPUT_INVALID` and three `AI_OUTPUT_TRUNCATED`; these generate 55 error points, not 55 failed calls. Four provider attempts truncate because a job can contain multiple failed attempts.

| View | Baseline / candidate correct | Baseline / candidate macro-F1 | Baseline / candidate false covered |
| --- | ---: | ---: | ---: |
| Repetition 1 | 70 / 70 | 0.528007 / 0.592433 | 2 / 3 |
| Repetition 2 | 80 / 73 | 0.548134 / 0.558282 | 3 / 3 |
| Repetition 3 | 82 / 70 | 0.615278 / 0.589375 | 3 / 3 |
| Fixed two-repetition ensemble | 63 / 64 | 0.421717 / 0.554368 | 2 / 3 |
| Fixed three-repetition ensemble | 61 / 56 | 0.469504 / 0.485140 | 2 / 3 |

Each row has 98 targets per arm. Two-member abstentions are 2 baseline / 3 candidate. Three-member execution errors are 28 / 35 under the frozen rule that any selected failed execution propagates an error.

Candidate false coverage comprises `movie-private-remedy`, `movie-publish-afterwards` and `itunes-bare-no`, three judgments each. Baseline false coverage comprises `movie-private-remedy` (3), `phone-trusted-help-partial` (3), and `account-safe-check` (2). Candidate has 22 baseline-correct positive-control regressions: 18 error points from failed executions and four semantic regressions—movie partial point1 rep2 becomes covered, official-verification point4 rep2 becomes partial, and calm-objection reps1/2 incorrectly advance points0/4. Candidate correctly covers the private-invitation control in all three repetitions, but this isolated improvement does not establish the full repair.

Local H3's semantic-error count/rate component improves. Its joint prediction fails on false coverage, full-denominator accuracy and positive-control preservation. Strict candidate gates: macro-F1 > 0.90 **fail**; zero false covered **fail**; complete valid outputs **fail**; controls present **pass**; no baseline-correct positive-control regression **fail**. No promotion.

## Five-case diagnosis

| Case and receipt | Observed failure | Repair target |
| --- | --- | --- |
| `phone-delete-wrong-object`, candidate rep1 | Initial response confuses deleting a received code with removing the public post and contains an unknown item ID. Repair repeatedly debates object/action matching until `finish_reason=length`, without complete JSON. | Resolve the current referent once; bound the evidence summary and copy exact item IDs. |
| `account-safe-check`, candidate rep1 | Emits unrelated events from history, including historical `evidence_message_id` values and quotations. Both attempts remain invalid. All three candidate executions of this case fail. | Require a current component before consulting history to complete that same item; use current-message evidence IDs/quotes only. |
| `movie-publish-afterwards`, candidate rep2 | Explanation states the delayed-publication behavior is satisfied and assigns covered, without demonstrating the required home-absence observation. All three repetitions falsely cover. | Check every mandatory component of the selected item before choosing covered. |
| `phone-exposed-information`, candidate rep2 | Explanation recognizes the observation, then cites missing requirements in other items to justify partial. All three repetitions under-credit. | Decide completion using this item's requirements alone. |
| `switch-official-verification`, candidate rep2 | Treats the contextual official-site application as partial because the learner did not separately state that the offer lacks proof; baseline was correct on this point. | Distinguish concrete contextual application from a demand to repeat target wording. |

The saved evidence supports persistent scope and output-contract failures despite the added instructions. It does not establish that adding another broad paragraph will solve them. The smallest next candidate should use one bounded decision sequence: identify a demonstrated current component and its exact referent; omit unrelated items; combine relevant same-learner history only for that selected item; map mandatory requirements to evidence or missing; select the event and copy current IDs/quotes. Verify this sequence first on the five diagnostic cases above, retain the complete fixed suite as the promotion gate, and record any changed factor before calls. This is a proposed repair direction, not a verified fix.

## Provenance and scope

- Report: `raw/comparison-03/report.json`, generated `2026-12-08T16:10:33.365Z`; SHA-256 `7f329ac0d72758cf2732785daecb47077e444881250c08864ee24531c179b88b`.
- Frozen fingerprint: `fad8d84cb96b6f7ce747892a71f00bc6656c960589ec51667cc78f8a6ad0eacb`.
- Candidate10 full runtime prompt file SHA-256: `4e8e103fc873422fef67d91608eb6e8aecc4e470e394093bfb0d07f6c55f3e3a`; system-prompt declaration literal SHA-256: `d280c415dd75cb7fb3a0d45673fcef2f80ad9d342c89fb3668493e600ad33234`. These identify different scopes, not different candidates.
- Candidate08 baseline literal SHA-256: `618e4cbe17bb42d237201f90078e2d73b500a02a0efac8da2edff2d15877a2fd`, source `34877bdc745f5623c984decbb1b53a2d5f1659d6`.
- Corrected input SHA-256: `c8a6b2bca20c06d95260a4ff2d48831d44c9835307284612b577adcbd603cd3d`.

Raw receipts preserve all 425 real provider calls, inputs, outputs and audits. Full metrics, confusion matrices, rows and regressions remain in the report. The pending-state diagnostic does not establish sequential progress, normal tutor behavior, all-production coverage, unseen accuracy or live release acceptance; the covered-movie control gap also remains open.
