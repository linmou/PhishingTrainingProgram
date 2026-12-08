# Candidate 11: current-turn scope before historical evidence

Intent: prevent unrelated historical evidence from producing new events while retaining candidate08's explicit coverage assessment.

Updated: 2026-12-08. Parent: candidate08, commit `34877bdc745f5623c984decbb1b53a2d5f1659d6`. Status: proposed, review pending.

## Observed failure and changed factor

Candidate09 weakened semantic accuracy when its evidence mapping was removed. Candidate10's added semantic clarifications did not pass reliability or false-coverage gates. Both are rejected. Comparison03 shows repeated events for unrelated earlier learner claims and earlier evidence-message IDs in current events. The next test changes the order of the assessment procedure in candidate08 without changing its task criteria or output mapping.

Insert this paragraph immediately before ASSESS MEANING; all other candidate08 source remains identical:

> CURRENT-TURN SCOPE
> First interpret the current learner message in its immediate conversational context and identify which items it actually addresses. Assess only those items. Then consult this learner's earlier statements to decide whether those items are complete. Do not emit events for other items merely because history contains evidence about them. Every emitted event uses the current input evidence_message_id and a contiguous quote from the current learner message; never substitute a historical message ID or quote. Historical evidence supports the judgment only. For each addressed item, the explanation and selected event must agree: an unmet required component means incomplete evidence, while a complete observation-only target has no additional behavior requirement. Apply the event's status eligibility after assessing evidence.

This is a process-order and current-anchor clarification, with a final consistency reminder. It does not inject target choices, expected labels, case-specific answers or external coverage logic. The classifier still decides relevance and whole-KP completeness semantically. The four combined-builder selector strings remain unchanged.

## Comparison

Compare candidate08 with candidate11 using the same corrected21-case full-inventory set, three repetitions, production model/settings and unchanged scorer. Retain invalid outputs and errors. Prediction: fewer invalid history-only events and fewer unsupported current updates, without increased false coverage or lost positive controls. Keep all PLAN.md gates unchanged. A valid response is not sufficient for acceptance.

Preserve exact baseline and candidate snapshots and independently review the actual prompt hash before calls. Prior failed candidates remain evidence, not adopted behavior. Sequential, tutor, production-failure completeness and unseen-case gates remain open.
