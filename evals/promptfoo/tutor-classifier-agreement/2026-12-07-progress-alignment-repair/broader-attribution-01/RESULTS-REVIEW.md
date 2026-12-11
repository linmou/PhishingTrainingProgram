# Independent broader-panel saved-run review

Intent: verify the broader diagnostic, separate final decision errors from invalid output, and identify the smallest evidence-backed next action.

Updated:2026-12-09. Reviewed candidate bundle:`747b4f59b300dc49dd30261d7dbf4bc3643a0e3cedae5206550f0b4513be75e6`.

## Verdict and fidelity

**Diagnostic advancement fails.** Independently validated the frozen artifact, all21 receipt identities/request-fidelity flags, recomputed report rows and metrics, and persistent budget records. Candidate82/98, macro F1=0.6787624141,4 false Covered,3 missed Covered and9 errors compare with historical92/98,0.8238541794,4,2 and0 respectively. There are no missing receipts.

All six cases overlapping AutoSciLab01 query2 have byte-identical initial provider messages and inference settings to that previously successful run. This verifies full prompt/input fidelity on the direct overlap. It does not identify why provider outputs changed; concurrency/timing and model variability remain uncontrolled. The broader data do not substantiate the repeated six-case gain.

There were67 completed requests, zero dispatch uncertainty and290235 tokens. Four initially invalid outputs triggered four format repairs; two repairs remained invalid. No paid calls were made during review.

## Final errors and remaining semantic failures

The9 error judgments come from two whole-case handler failures, not nine semantic decisions:

- location-photo-check: one member used evidence_type=behavior, then repeated that invalid enum in its repair. Two other members returned valid action evidence. The unchanged handler returned AI_OUTPUT_INVALID for all4 items.
- cyber-report-and-support: initial outputs included an unknown item ID; two repairs corrected their contracts, while one final response retained an explicit no_event entry with evidence_type=none and empty required strings. The handler returned AI_OUTPUT_INVALID for all5 items. All these provider responses ended with finish_reason=stop; this was not observed token truncation.

The remaining7 wrong judgments have valid handler output:4 false Covered,1 missed Covered and2 inappropriate initial_signal events. The two other missed Covered judgments are inside failed cases. Format-only repair therefore cannot establish semantic acceptance.

The positive private-invitation case was downgraded because the explanation demanded the observation in the current turn despite acknowledging relevant history. The bare-assent case labels the contribution assent_to_tutor_supplied_answer but still awards initial_signal. Movie timing still substitutes destination risk for the home-absence requirement. These are final delivered outcomes; individual-vote disagreement remains a diagnostic rather than an independent release veto.

## Minimal next action

Keep the candidate fixed while the independently authored/blindly labeled cohort is prepared. Before more paid tuning, inspect and test the existing output-repair contract against these saved invalid payloads: the current generic repair instruction does not name the violated evidence_type enum or unknown item ID. A narrowly scoped improvement would provide exact structural validation errors and permitted IDs/enums to the repair call, preserving LLM semantic event selection and the existing bounded retry policy. Do not silently remap semantic events or ignore failed votes.

Treat that as a distinct product reliability change with its own deterministic contract tests and required deployment gates, not evidence that semantic quality is repaired. Continue independently calibrated semantic evaluation separately. Do not change gold labels to match these outputs or resume six-case prompt search based solely on this failure.

## Evidence hashes

File SHA-256 values relative to `../raw/broader-attribution-01/`:

| Artifact | SHA-256 |
| --- | --- |
| frozen.json | `7ba38624bbf714df0fa3ca231dcec34758b71686d909dadee97f0204f87c3159` |
| report.json | `4287796f92ac0df47542eae42332896644847b5db8c0bfea6598e8543114424e` |
