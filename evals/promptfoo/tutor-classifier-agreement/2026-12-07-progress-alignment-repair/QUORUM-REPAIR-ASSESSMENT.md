# Degraded three-vote quorum assessment

Intent: identify the smallest availability repair without changing who decides learning coverage.
Updated: 2026-12-09. Source baseline: `c665938`; offline assessment only, no runtime changes or provider calls.

## Observed failure

`tutor-system/supabase/functions/assessment-api/index.ts` gathers three independently validated analyses with `Promise.allSettled`, then throws on the first rejected outcome. Thus one invalid member cancels two agreeing valid members. `selectMajorityLearningEvents` already requires two matching item/kind votes and exactly three trials.

Saved evidence: `raw/broader-attribution-01/frozen.json`, `report.json`, and candidate receipts `location-photo-check.json` and `cyber-report-and-support.json`. These receipts include all raw provider attempts, validation audit records, member outcomes, and original final outcomes. Original receipts remain unchanged.

| Offline aggregation | Correct /98 | Macro-F1 | Error judgments | False Covered | Missed Covered |
|---|---:|---:|---:|---:|---:|
| Original all-members-valid handler |82|0.678762|9|4|3|
| Recover only degraded turns whose two valid members agree on every item |86|0.711607|5|4|2|
| Treat the failed member as an empty event list |89|0.704315|0|5|2|

The photo case has two valid votes `[no_event, demonstrated_understanding, no_event, no_event]`, exactly the reference. The failed member twice used unsupported `evidence_type: behavior`. Recovering the valid quorum repairs four erroneous outputs without interpreting learner meaning in Edge.

The cyber case is different. Its two valid members agree on Covered for KP2, but the reference is partial; their agreement is a semantic error. They disagree on KP5: Covered versus partial. Treating the failed third member as empty silently maps that unresolved disagreement to no event. This improves the aggregate count while adding false credit and losing a real coverage opportunity. Quorum handling alone therefore cannot establish candidate acceptance.

## Smallest safe runtime change to evaluate

The existing `tutor-system/docs/ai-behaviors/transfer-status-response-contract.md` explicitly requires every trial to succeed. Any degraded-quorum implementation would change that declared contract and needs its own justified contract revision; the instruction to tolerate minority semantic votes does not authorize interpreting malformed output as a valid no-event vote. No implementation is made here.

Keep three configured members and a fixed two-vote threshold. Do not lower the threshold to a majority of surviving members. Preserve full response validation, learner ownership, exact current-message quote, item identity, transition eligibility, and provider-attempt audit writes.

For an otherwise valid request with one failed member, tolerate only explicitly classified provider/output failures. Require two wholly validated members. Compare their event kinds for every scoped item, treating omission from a **valid** member as no event. Accept the degraded turn only when the two members agree for every item. Pass the two valid event lists and an explicit empty placeholder to the existing two-of-three selector only after this agreement check; do not present that placeholder as a successful provider judgment. Preserve the failure in diagnostics.

Keep the existing complete-three-member behavior unchanged. With fewer than two valid members, or disagreement between two surviving members, retain failure and avoid marking the message successfully analyzed. This narrow rule repairs the observed photo availability bug without introducing partial-application persistence semantics.

## Caveats and required tests

- A malformed event invalidates its whole member response; do not salvage selected events from that response.
- Two valid omissions are a valid no-event quorum. One omission versus one positive event, or two different positive kinds, is unresolved when the third member failed.
- Do not swallow auth/scope errors, invalid authoritative state, unknown exceptions, or audit-persistence failures. Provider validation failure and audit-storage failure need distinct provenance if existing error codes are ambiguous.
- Per-item partial application requires a separate persistence contract: an unresolved item must remain retryable, while already applied events remain idempotent. The existing message-level completion interface does not establish that contract.
- Tests must cover two-valid agreement, two-valid disagreement, one-valid/two-failed, invalid identity/quote responses, audit failure, fixed two-of-three threshold, and an unchanged complete-three-member path. An offline handler replay must confirm persisted-analysis payload and reducer transitions, not merely recalculate labels.
- This is a post-result counterfactual analysis, not a measured new handler run. The semantic false credits remain; the frozen prompt is not accepted by this calculation.
