# Independent paired-holdout saved-run review

Intent: verify the small independent diagnostic and bound its implications against the failed broader production-derived panel.

Updated:2026-12-09.

**Both arms pass this diagnostic and tie; attribution-only shows no measured outcome improvement here.** Independently validated the frozen artifact, all12 receipt identities/request-fidelity flags, recomputed report rows and candidate metrics. Both arms deliver27/28 correct, macro F1=0.9262411348, zero false Covered, zero missed Covered and zero errors. Both miss the same partial-credit judgment. The saved continuation_gate=true is supported for this set only.

Initial user input and inference settings match exactly between arms for every case. Both use18 calls, with no repairs or dispatch uncertainty:36 total. Baseline usage is60513 prompt +2910 completion =63423 tokens; attribution-only uses62619 +4127 =66746, an additional3323 tokens (about5.2%) for identical final outcomes. Total usage is130169 tokens. No paid calls were made during this review.

The shared error is h07-b, point_index3: the learner states that the public address tells everyone where the house is. This supplies the location-precision target's observation while the general-location behavior is absent. The adjudicated initial_signal follows the specification's requirement to count every demonstrated configured idea, including overlapping targets; both outputs instead return no_event because they focus on the missing behavior or mark the point unrelated. Preserve the pre-run adjudication and record a missed partial-credit event. Agreement between the two models is not grounds to relabel it. It is not missed Covered and should not be hidden by the zero missed-Covered count.

The small independently authored set supports only this bounded diagnostic result. It does not supersede the broader production-derived final-outcome failure (candidate macro F1=0.6787624141 with9 invalid judgments and separate semantic errors). No larger paid journey-acceptance run or production release is justified by this pass. Keep the candidate unchanged, retain the shared partial-credit issue for specification-driven product work, and do not tune against these now-observed cases while continuing to call them unseen.

File SHA-256 values relative to `../raw/holdout-attribution-01/`:

| Artifact | SHA-256 |
| --- | --- |
| frozen.json | `6cd98ddb419d10684cf42b4acc6769acee305013abf1eca1839255740d200b37` |
| report.json | `05a09c394d3c92f3ca1f258979131eb65a48feb39b2e49c62272cb82c26ef4bd` |
