# Iterative prompt refinement

Intent: retain each prompt candidate's evidence and reject case-level regressions rather than hiding them in averages.

Updated: 2026-12-07. Initial evidence commit: `f4e6dd2ce7572e9bedcf6d4d24234522cbea958a`.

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
