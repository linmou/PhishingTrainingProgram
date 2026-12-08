# Iterative prompt refinement

Intent: retain each prompt candidate's evidence and reject case-level regressions rather than hiding them in averages.

Updated: 2026-12-07. Documentation review baseline: `e632e4b4`. Initial evidence commit: `f4e6dd2ce7572e9bedcf6d4d24234522cbea958a`.

## Audit conclusions

Read this table for the review conclusions; linked records retain exact hashes and evidence. All candidates cleared prompt-integrity review, permitting tests without establishing behavioral acceptance.

| Candidate / review | Finding and resolution | Measured outcome |
| --- | --- | --- |
| 02: [primary](audit-candidate02.json), [second reviewer](audit-candidate2.json) | Prompt-only scope and semantic rules supported. Harness retained complete pairs and original-case reporting; prior holdouts treated as exposed. | 37/59 correct; seven regression entries. Rejected under the then-current gates. |
| [03](audit-candidate03.json) | Requirement/evidence mapping grounded; output length and short contextual replies identified as risks to measure. | 39/59 correct; one handler failed at the token limit. Rejected. |
| [04](audit-candidate04.json) | Scope and attribution rules grounded. Post-run inspection confirmed tutor-supplied observations and extra tutor demands still affected decisions. | 34/59 correct; 14 missed-covered outcomes. Rejected. |
| [05](audit-candidate05.json) | Caught contradiction rule covering denial but potentially omitting conflicting intended actions; corrected before execution. Teaching examples were general contrasts. | 48/59 correct; four regression entries and five false-covered outcomes remained. Rejected under the then-current gates. |

The [experiment log](experiment_log.md) records chronology; candidate sections below retain results and raw-evidence locations. The later [mixed experiment](../2026-12-07-mixed/README.md) records the user's replacement selection and plateau criteria.

Superseded on 2026-12-07 at source `cf136d40290f560810bb1e5fa3ff704d7da62dd7`: the user replaced the zero-case-regression objective below with a fixed normal/hard sample and plateau stopping rule. See the [bounded mixed-sample plan](../2026-12-07-mixed/README.md). Historical results and decisions below remain unchanged.

The user requested continued refinement with no regression. The baseline remains the immutable production-prompt results from the [first comparison](../2026-12-07-coverage/README.md). A candidate must satisfy the existing semantic gates and introduce **zero baseline-correct to candidate-incorrect cases** on event, resulting state or assessment-route metrics.

Candidate 02 is rejected at the diagnostic stage. Its changed factor was the classifier system-prompt literal: scope actual requirements first, combine only the assessed learner's evidence, match each distinct task, then select the event. Handler, target data, output schema and provider configuration remained fixed. The diagnostic includes all previous regressions and false/missed-covered cases plus their controlled-pair siblings, complete inventory groups and sequence predecessors: 59 target decisions in 48 message jobs. Each job invokes the actual three-member handler once, giving 144 provider calls.

| Same diagnostic cases | Baseline | Candidate 02 |
| --- | ---: | ---: |
| Correct event | 37/59 | 37/59 |
| Correct resulting state | 37/59 | 38/59 |
| Correct assessment route | 55/59 | 53/59 |
| False covered | 8 | 9 |
| Missed covered | 12 | 9 |
| Valid handler results | 59/59 | 59/59 |

There are seven case-level regressions: E07, E11, N06, af86353_N19, af86353_NH07, inventory_REAL-9-KP4 and propagated_S05. The last is route-only: the candidate emits demonstrated understanding rather than spontaneous transfer. Six exact-event improvements do not cancel these regressions. The diagnostic is deliberately concentrated on known failures and cannot estimate whole-suite accuracy.

Saved model explanations still substitute avoiding a link for observing a domain mismatch, omit an explicit app-check conjunct, confuse another student's statement with the assessed learner's evidence, and refuse to combine an earlier learner behavior with a current observation. They also equate checking website warnings with contacting support and invent a safety-action requirement for an explanation-only point. These are observed explanation/output patterns, not claims about hidden reasoning.

Evidence: [experiment log](experiment_log.md), [candidate audit](audit-candidate02.json), [runner](refine.cjs), and local raw `output/prompt-only-refinement-20261207/candidate-02-diagnostic/`. Its `frozen.json` includes the complete prompt/source snapshots; object hash `a86fb691207e6260066dce1a32fd74288cb4c925b92b9dd6902a600c489340be`. Prompt file SHA-256: `ee430233cbd53a48d585744a5a028e4c4fc88c3c0ebac0bf7467f6a7b9d20c9f`. Final diagnostic summary: `summary-1796675478318.json`.

The next candidate remains subject to full historical validation and replacement independent holdouts after diagnostics. The new holdouts are frozen privately and were not called or exposed during this diagnostic.

## Candidate 03

Candidate 03 added requirement-to-evidence mapping before event selection and raised the explanation instruction from 45 to 250 words, while preserving the provider's 2400-token limit. The same 59-case diagnostic produced 39 correct events, 40 correct states, 54 correct routes, seven false-covered outcomes and nine missed-covered outcomes. Four baseline-correct cases regressed: E08, af86353_N03, inventory_REAL-9-KP1 and propagated_S05 (route only). It is rejected.

There were 146 calls, including two format repairs. One of 48 handler jobs failed because a member's focused_F14 output reached the 2400-token limit. Its saved visible explanation repeatedly reconsidered current-message versus earlier-message evidence instead of completing concise JSON. The invalid result is retained separately; it is not counted as a missed-covered semantic decision. The supporting all-record validity gate fails even if a row is otherwise excluded from semantic scoring.

The requirement mapping corrected focused_F07's missing app-check conjunct and E07's support-contact substitution. Other outputs still dropped the observation task from their listed requirements, attributed another learner's earlier statement to the assessed learner, imported extra demands from a tutor question, or invented an implied safety-action requirement. Raw source and results are in `output/prompt-only-refinement-20261207/candidate-03-diagnostic/`, summary `summary-1796675841873.json`. Prompt SHA-256: `7cf3e8bdf03cb2fe5018698daa160ef2bb41b7bd5c85783f8f3e0085e0d220d6`.

The adapter now verifies exact expected arm/job identities, recomputes stored scores and checks validity for every record, including descriptive cases. Four offline regression tests cover complete evidence, missing records, score tampering and an invalid descriptive record. All pass; these integrity improvements do not change the semantic labels or acceptance thresholds.

## Candidate 04

Candidate 04 limits required tasks to `area_text`, makes per-item eligibility authoritative, distinguishes quoted third-party statements from the learner's own evidence, permits direct full coverage from pending, and uses a bounded factual observation/behavior mapping. Its explanation instruction is 180 words; the provider configuration remains unchanged. It also states that examples with abbreviated targets do not override additional requirements in the actual target.

All 144 calls completed without repairs or invalid handlers. On the same 59 decisions, event correctness falls to 34, state correctness is 35 and route correctness is 54. False-covered outcomes fall to five, while missed-covered outcomes rise to 14. Twelve cases regress from the baseline: E01, E07, E08, H10, H15, N06, af86353_N03, af86353_N04, af86353_NH07, af86353_V03, inventory_REAL-9-KP4 and propagated_S05 (route only). The candidate is rejected.

The focused missing-observation, omitted-conjunct and earlier-behavior completion cases improve, but the broader loss of correct decisions prevents acceptance. Raw evidence is in `output/prompt-only-refinement-20261207/candidate-04-diagnostic/`, summary `summary-1796676192159.json`. Final prompt SHA-256: `7e54d039bf72d2a89c1f3c91b9fabfd9cd65188bf45e8c8cfa29ed51ae48b5b0`. A first freeze attempt correctly rejected a superseded hash before creating any manifest or provider call.

## Candidate 05

Candidate 05 replaces the longer rule prose with shorter rules and six general contrastive examples using different teaching scenarios. They illustrate narrow versus compound targets, intended actions, learner-owned history, tutor-question scope, unrelated unsafe intentions and conjunctions/alternatives. The explanation instruction is 150 words. Independent review corrected a pre-run contradiction rule so conflicting actions remain in scope; the superseded freeze produced no calls.

On the same diagnostic, correct events rise to **48/59**, with 49 correct states and 58 correct routes. False-covered outcomes are five and missed-covered outcomes are four. All handlers are valid after 147 calls, including three format repairs. Four baseline-correct cases still regress: E08, E11, inventory_REAL-9-KP4 and propagated_S05 (route only). There are 14 event improvements, but the candidate remains rejected because these regressions and false credits persist.

Remaining false credits are FH06, af86353_N05, af86353_NH03, focused_F03 and inventory_REAL-2-KP2. Raw evidence is in `output/prompt-only-refinement-20261207/candidate-05-diagnostic/`, summary `summary-1796676529191.json`. Final prompt SHA-256: `c881490f39632542ce2b471d7872af2a27abe4f275b8692436ac7222ab131df5`. Fresh independent holdouts remain untouched; this improvement is on exposed diagnostic cases.
