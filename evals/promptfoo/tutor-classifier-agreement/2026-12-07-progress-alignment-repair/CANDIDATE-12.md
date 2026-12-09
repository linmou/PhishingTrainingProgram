# Bounded evidence-boundary repair

Intent: repair concrete learner-evidence mistakes using existing outputs, with a small paid-call screen before any broader validation.

Updated: 2026-12-08. Source baseline: `f7e5e8aa`. Status: proposed; audit and preregistration precede calls.

## Reused evidence

The October 15 [qwen3.8 comparison](../../refinement-20261014/qwen38-model-comparison-20261015.md) already found improved aggregate classification with remaining invalid quotations, identifiers and semantic regressions. The December model comparison is not a new discovery of general model superiority. Reuse its candidate08/qwen3.8 saved predictions; make no new baseline or judge calls for this screen.

The saved outputs show three actionable errors: interpreting `any defining charecteristics` as an ungrounded fragment despite the preceding background-check question; treating `no` as independent understanding after the tutor supplied the reward-risk conclusion; and substituting risk of being found at a destination for a distinct requirement about announcing absence from home. The earlier conversational explanation incorrectly combined publication timing and approximate time into one KP. The configured inventory separates those dimensions; this patch uses its actual requirements.

## Candidate and budget

Insert CANDIDATE-12-PATCH.json immediately before ASSESS MEANING in the frozen candidate08 system-prompt source. All other prompt text, examples, model settings and full inventories remain fixed. The whole-point event is still selected by the LLM; no semantic field aggregation is added.

Six fixed full-context cases: itunes-bare-no, movie-publish-afterwards, location-photo-check, phone-exposed-information, location-private-invitation, account-sender-check. The first three are targeted errors; the last three guard recognition-only credit, cumulative evidence and ordinary sender checking. Preserve every KP judgment, not only the target. Cases are exposed development regressions, not holdouts.

One repetition per case, using the actual three-vote handler: 18 initial requests, at most 36 total with existing format repair. A hard call cap and immutable receipts enforce this bound. No new baseline calls; compare saved model-01 candidate repetition 1 for the exact same inputs and settings, retaining its failures. Temporal variation limits causal attribution. Record tokens from actual receipts when available; no invented dollar estimate. Do not automatically launch a larger run.

## Screening decision

Proceed to further verification only if every targeted reference decision is corrected, all outputs validate, and no previously correct point becomes incorrect. Report all-point accuracy, false coverage, missed coverage, failures and paired changes. This stringent small screen is a cost-saving rejection filter, not production acceptance. A pass still needs existing saved ordinary cases, repeated checks, sequential progress, tutor behavior and release gates. A failure triggers inspection of these saved outputs before another expenditure.

The rubric/reference labels are unchanged. The movie observation boundary is inherited from the earlier independently reviewed reference correction. Exact prior/next prompt hashes, input/output pairs, call counts and failure evidence belong in the run record. Independent review must check contextual short-answer credit is not categorically banned and the actual patch is confined to the LLM instructions.
