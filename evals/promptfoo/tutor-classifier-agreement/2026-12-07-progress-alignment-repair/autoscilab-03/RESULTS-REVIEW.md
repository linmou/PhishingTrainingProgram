# Independent saved-run review

Intent: verify the input-label screen and distinguish format failure from semantic failure.

Updated: 2026-12-09. Source baseline: `08efde3`.

**The candidate fails the screen.** Independently validated the frozen source, all six receipt identities, the recomputed report rows and durable request budget. Result:23/27 correct, zero majority false credit, one missed covered judgment, four invalid judgments, and one individual false-credit vote. There were19 completed requests, including one format repair, with no dispatch uncertainty; saved provider usage totals78943 tokens. No paid calls were made during review.

All four invalid judgments belong to location-photo-check. One member emitted evidence_type=behavior rather than the permitted action/recognition/explanation enum. Its repair repeated behavior and remained invalid. The other two members returned valid action evidence, but the actual handler rejected the whole case with AI_OUTPUT_INVALID. Thus the23/27 score cannot be interpreted as four semantic misclassifications or evidence that the labels weakened all four photo targets. The separate movie individual-vote false credit still prevents acceptance even apart from the format failure.

The intervention changed requirement framing and ran with higher concurrency than its historical comparator. This one exposed-panel run cannot establish that either caused the format error. No runtime repair, holdout acceptance or product completion is established.

File SHA-256 values, relative to `../raw/autoscilab-03/labels/`:

| Artifact | SHA-256 |
| --- | --- |
| frozen.json | `5e0217c1cc6bb47ac51b3f789b410095ff197e4d31d7cc2e081d3df9f3523479` |
| report.json | `416611ddca9140e25dc09ee18a3400d0a01ffd023bcd8f7651f7c93ee65c2661` |
| candidate/location-photo-check.json | `e1712b8fd6732445bae48378c9ca2aa180ac3c46c42427bca9f7b57f010571e4` |
