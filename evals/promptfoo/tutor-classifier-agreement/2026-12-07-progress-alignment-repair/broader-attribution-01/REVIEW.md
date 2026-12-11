# Independent broader-panel readiness review

Intent: verify scientific comparability and bounded execution before the full existing-panel diagnostic.

Updated: 2026-12-09. Reviewed source baseline: `c665938956a05e4ac1e7bee70a411070ad1fc74b`.

**Ready to freeze and run one diagnostic repetition:63 initial requests, at most126 including retries.** No paid calls were made during this review. The attribution-only bundle matches the declared identity. Independently validated the model-01 frozen source and every historical candidate repetition1 receipt; the21 cases and98 references remain unchanged.

The historical comparator recomputes to92/98 correct, macro F1=0.8238541794,4 false Covered,2 missed Covered and0 errors. Class support is81 no_event,9 initial_signal and8 demonstrated_understanding. The fixed macro class set and all98 judgments remain in the report denominator, including missing/invalid outcomes. The comparison is historical and counterfactual against revised KPs, not measured current-runtime accuracy or an unseen holdout.

The initial gate allowed a shared nonzero error count. That issue is resolved: advancement now requires zero candidate errors and no missing cases, macro F1>0.90, and no regression in macro F1, false/missed Covered or errors. Individual votes remain diagnostics, not a universal veto. Aggregate success does not settle the disposition of consequential errors or establish release acceptance.

Inspected five focused tests and the implementation agent's passing Node22 results: actual-call concurrency bounds, durable126-request limits across resume, interrupted reservation/tamper handling, actual-handler invalid-format repairs with fixed98 denominators, and refusal to advance with one shared error despite macro F1>0.90. The limiter bounds provider calls rather than case jobs; with21 three-vote cases there are at most63 initial requests concurrently. Successful case receipts are reused on resume, and uncertain reservations remain charged. Concurrent launches of the same run are outside the reviewed single-owner workflow.

Preserve per-class results and separate unsupported/missed credit. Eight covered reference judgments cannot justify a95% precision guarantee. Fresh independently authored and blindly calibrated cases remain a separate requirement; the earlier reviewer-authored synthetic set is useful transfer evidence, not pristine holdout evidence. Do not tune this frozen candidate against the fresh holdout after inspection and still describe it as unseen.

| Reviewed identity | SHA-256 |
| --- | --- |
| PLAN.md | `2c100d41b52d93c102f5cc43dc6bdcc4f6321a186cde9a61c3b1aa52e3f3c388` |
| ../broader-replay.cjs | `48de993b9a777ba8e63e80ea91de0c64fa01681cbda3cfa0b72621b9943180fc` |
| ../broader-replay.test.cjs | `46ece637823a764529a88ffa91a35d4a092bc28328ea7d38bebf87e8cd04bc01` |
| Candidate bundle | `747b4f59b300dc49dd30261d7dbf4bc3643a0e3cedae5206550f0b4513be75e6` |
| Full cases object | `442387799124b4e2839f6d1e7fe99f8501c19b322216a67ce87c97c1ea999e90` |
