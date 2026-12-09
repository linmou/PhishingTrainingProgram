# Evaluate delivered progress decisions, not perfection on the tuning set

Intent: correct an overly strict development stopping rule and separate diagnostic tuning from generalization and product acceptance.

Updated: 2026-12-09. Source baseline: `685e063`. Trigger: the user challenged the27/27 requirement and the overfitting risk from repeated tuning.

## Historical rule and correction

AutoSciLab01–05 were preregistered with27/27 majority judgments, zero individual false-credit votes and valid outputs on the same six exposed cases. Preserve those original results and verdicts. The user did not require universal individual-vote perfection. Using that rule to veto broader evaluation of the attribution-only candidate, which had27/27 final decisions twice, was not justified by the product's three-vote decision process.

Perfect performance on a finite set is not itself proof of overfitting. Repeatedly adjusting prompts to make that same tiny set perfect creates a substantial risk, and those results cannot establish generalization. The27 judgments are six learner turns with multiple KPs, not27 independent learners; repeated votes are not independent case coverage.

## Next evaluation scope

Freeze the existing01attribution-only candidate rather than choose another prompt using holdout feedback. Use the complete existing production-derived panel and ordinary controls as exposed regression evidence, plus a separately authored and independently labeled set whose author did not see target prompts or development dialogues. The current reviewer-authored six-case draft is useful independent-author synthetic diagnostic material, but the author saw prior prompts/failures; it must not silently satisfy the stricter unseen-holdout requirement.

The primary behavior unit is the final event delivered by the actual three-vote handler and its resulting learner progress. Individual member votes remain useful stability diagnostics; an isolated wrong vote is not a universal release veto. Preserve model repetitions, three-way-tie handling, invalid-output/error denominators and the distinction between internal production votes and separate evaluation repetitions.

Use the existing evaluation contract's macro-F1 strictly greater than0.90 overall and within required applicable evaluation partitions, with three independent generations per case for formal acceptance. Report class supports, confusion matrices, per-class precision/recall, unsupported Covered outcomes and missed Covered outcomes separately. Do not invent a95% reliability claim from a few positive cases. Non-regression must compare the same metrics/cases/settings/partitions; extra easy negatives cannot hide worse coverage decisions.

Before a paid acceptance run, preregister the full manifest, comparable baseline, operational budget and consequential-error treatment. The aggregate threshold alone does not settle acceptable false-credit risk. Distinguish genuine hard constraints (for example learner identity and exact state-transition integrity) from ordinary classifier mistakes; justify any hard semantic case gate from product requirements, not a desire to perfect the tuning set. No retrospective threshold change can turn prior experiments into a release pass.

Full release still requires independently checked labels and coverage, sequential progress, appropriate tutor behavior, actual hosted persistence, and staging/merge/production verification. The candidate is presently **eligible for broader evaluation, not accepted or deployed**. New small-set wording experiments are deferred in favor of that broader assessment.
