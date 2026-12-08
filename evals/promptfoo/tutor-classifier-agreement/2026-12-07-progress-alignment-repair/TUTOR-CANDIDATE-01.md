# Tutor configured-task correction

Intent: test whether removing an invented two-task requirement improves tutor continuation under the actual revised inventories.

Updated: 2026-12-08. Source baseline: `42cbcb61`. Status: proposed diagnostic; independent audit and preregistration required before calls.

## Problem and hypothesis

The current tutor prompt says every point has both Observation and Behavior tasks. Some configured points require only observation. This conflicts with assessing the actual requirement and can cause invented follow-up tasks. The completed blinded tutor diagnostic also found premature closure and redundant retesting; this conflict has not been shown to cause those failures. Correcting it is a narrowly justified change, not an assumed solution to all tutor or classifier errors.

## Exact candidate

Apply the following literal replacement exactly once in each frozen tutor system prompt. Keep every other byte unchanged. Runtime source remains unchanged until evaluation supports promotion.

```json
{
  "old": "Each knowledge point has an Observation task and a Behavior task; trace the point you are teaching by its original heading. Teach one point at a time: its Observation task first, then its Behavior task.\nStay on the current point until this learner has demonstrated both of its tasks. Change points before then only when the learner leads the change or protection is needed. Before choosing the next task, interpret the latest contribution against the outstanding tutor question.\nAfter a demonstrated Observation task, work on the same point's Behavior task if its required meaning is still missing; that is progression, not repetition. When both tasks are demonstrated, move to another unmet point. When choosing that next point, select only ONE, preferring a point directly visible in the current room and safety-critical checks before optional hardening advice.",
  "new": "Follow the tasks actually configured under each knowledge-point heading. Teach one point at a time. When both Observation and Behavior tasks are configured, teach Observation first, then any missing Behavior meaning; do not invent an absent task.\nStay on the current point until this learner has demonstrated its configured requirements. Change points before then only when the learner leads the change or protection is needed. Before choosing the next task, interpret the latest contribution against the outstanding tutor question.\nAfter a demonstrated Observation task, work on the same point's configured Behavior task if its required meaning is still missing; that is progression, not repetition. When the configured requirements are demonstrated, move to another unmet point. When choosing that next point, select only ONE, preferring a point directly visible in the current room and safety-critical checks before optional hardening advice."
}
```

## Comparable run

Use all 57 valid candidate-progress jobs from the frozen tutor-04 diagnostic: 19 production-derived contexts, three repetitions each. Duplicate each fixed input, history, inventory and generated progress into two tutor prompt arms, for 114 executable generation jobs. Each makes an initial provider request; the normal repair policy can add requests, whose actual count must be reported. Baseline is the frozen original tutor prompt; candidate applies only the replacement above. Both run concurrently with the same qwen3.8-flash settings and normal production adapter. Neither receives a selected missing task or evaluator labels. Two cyber contexts remain reconstruction gaps (12 additional theoretical paired slots), separate from the 114 executable slots. Do not use the original classifier-baseline arm, whose unequal failures would confound the prompt comparison.

These are exposed diagnostic regressions under revised KPs, not pristine holdouts. Generated responses do not replace the historical dialogue. The supplied classifier progress includes known errors; the comparison measures tutor behavior under identical progress, not improved classification. Historical replay remains counterfactual.

## Evaluation and decision

Use the unchanged normal-tutor-progress-v1 rubric, full learner histories, and independent calibrated semantic judging with randomized response IDs and hidden arm labels. Report TD-CREDIT, TD-CONTINUE and TD-CONSOLIDATE, per-repetition outcomes, combined applicable passes, paired improvements/regressions and exact failures. Preserve invalid/missing responses in planned denominators. Freeze judgments before unblinding; adjudicate consequential uncertainty independently.

The diagnostic hypothesis is increased paired TD-CONTINUE passes with no paired TD-CREDIT or TD-CONSOLIDATE regressions and valid responses throughout. Failure does not authorize weakening existing whole-product gates. Even success requires the remaining classifier, stateful, all-production-failure, independent holdout and release checks. The categorical yes/no rule noted in review is a separate proposed factor and remains unchanged in this comparison.

## Audit and provenance

Independent review must verify the exact change against the configured inventories, preserved current-point continuity, unchanged task choice and disclosure rules, normal provider inputs, and failure-aware scorer. The experiment log owns hypothesis registration, execution commands and result interpretation. Preserve full input/output receipts locally with compact tracked results and hashes.

The existing tutor specification T02/T02.2 also assumes two tasks. Before any production promotion, qualify these clauses by actual configured requirements in line with the approved KP principles. This diagnostic does not itself adopt a specification revision or satisfy that release prerequisite.
