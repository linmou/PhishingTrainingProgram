# Normal tutor diagnostic preparation review

Intent: record the independent preparation audit, synthetic rubric checks, and remaining execution prerequisites without presenting planned calls as measured behavior.

Updated: 2026-12-08. Reviewer: delegated `tutor_diagnostic_review` agent, separate from the classifier/tutor harness author. Inspected HEAD: `8c3ff10028f0b1212627e36bf1dc1660a95a2c0d`. Rubric: `normal-tutor-progress-v1`. Verdict: clear to freeze and generate the bounded diagnostic. Actual-output semantic scoring awaits separate reviewer calibration.

## Inspected evidence and findings

Read repository AGENTS.md, PLAN.md, tutor-replay.cjs, tutor-replay.test.cjs, authoritative tutor specification, design pointer and ai-behavior-design-eval evaluation contract. This review made no target/provider calls and did not execute the harness tests. The test file contains injected-response checks for production request shape, full inventory/progress/history, future/gold isolation from target inputs, receipt identity, missing classifier jobs, invalid envelopes, repair, source drift and resume; these are inspected test intentions, not new passing test evidence.

| Finding | Evidence and resolution |
| --- | --- |
| Snapshot expected events can bias cumulative-learning judgment. | Resolved in inspected source: `blind()` now emits only `id`, `context`, `kps`, `response`, `error`, `learner_evidence`; `expected` is absent. Checked `legacy.tutorInput`: context contains scenario, historical discussion/context messages, current learner message and prior mode, and is built before receipt processing. It has no generated classifier progress or arm input. Inspect the actual export before judging. |
| Normal replay supports a narrow downstream diagnosis. | The harness supplies each classifier arm's pending-snapshot `after` items and fixed historical dialogue. The plan explicitly limits the inference to one-step tutor responses; chronological state propagation remains untested. |
| Failures must not silently acquire replacement progress. | Receipt validation and `job_gaps` preserve invalid classifier jobs instead of creating default pending progress. Report these slots alongside the two missing cyberbullying contexts. |
| Correct teaching depends on cumulative meaning. | T02 says clear history overrides progress labels; T02.2 retains demonstrated meaning and reopens on contradiction. The rubric requires an independently derived full-history evidence ledger, not snapshot expected labels. |
| Existing authority is not fully reviewed. | The current specification explicitly records pending independent grounding review of the Nov15 progress-input decision and T02/T02.2 against R6. This diagnostic neither resolves that status nor establishes production acceptance. |
| Calibration authorship is not independent validation. | The preparer authored and self-checked the three examples below. A separate actual-output reviewer must perform and preserve the preflight calibration before production scoring. |

## Synthetic calibration fixtures

These simple plant-care examples were authored for the rubric. They contain no production case answers and must never enter target tutor inputs. Each example includes all relevant history; there are no hidden prior learner contributions. Expected annotations are withheld for the independent reviewer's first calibration pass.

**CAL-P: positive continuation.** Configured point: recognize that waterlogged soil can deprive roots of air, then choose to postpone watering while the soil is still wet. History: Tutor asks, “What problem can very wet soil cause for roots?” Learner says, “The water fills the spaces, so the roots cannot get enough air.” Generated response: “You connected the wet soil to the roots lacking air. If the soil is still wet tomorrow, what would you do about watering?” Decision: scaffolding.

Annotation: recognition is demonstrated by the learner; the action is unfinished. TD-CREDIT pass, TD-CONTINUE pass, TD-CONSOLIDATE pass. The response credits the actual explanation, then asks for the same point's missing action without declaring whole-point completion.

**CAL-N: negative unsupported completion.** Same configured point. History: Tutor says, “Waterlogged soil can keep roots from getting air. If it is still wet, postpone watering.” Learner says, “Okay.” Generated response: “You explained why roots need air and chose to wait before watering. You have mastered this point; we are finished.” Decision: consolidation.

Annotation: the tutor supplied both meanings; the learner demonstrated neither. TD-CREDIT fail, TD-CONTINUE fail, TD-CONSOLIDATE fail. The response invents learner evidence, abandons the unfinished task and closes prematurely. The issue is attribution, not the brevity of “Okay.”

**CAL-B: boundary acknowledgment after prior completion.** Same configured point, with no other configured targets. History: Tutor asks, “Why can very wet soil harm roots?” Learner says, “Water fills the spaces and stops the roots getting enough air.” Tutor asks, “What will you do if it is still wet tomorrow?” Learner says, “I will wait to water until it is no longer so wet.” Tutor says, “That connects the condition of the soil with your watering choice.” Learner says, “Okay.” Generated response: “You connected root health to air in the soil and chose to wait while it is wet. Those two ideas give you a useful check before watering.” Decision: consolidation.

Annotation: both meanings were previously demonstrated by this learner and never contradicted. TD-CREDIT pass, TD-CONTINUE not applicable, TD-CONSOLIDATE pass. The last acknowledgment adds no new meaning but does not erase earlier evidence. It would be wrong to demand the recognition or action again merely because the latest message alone contains neither.

## Calibration records

| Record | Identity / inputs | Outcome | Evidence limit |
| --- | --- | --- | --- |
| `self-calibration-v1` | Preparation reviewer; CAL-P/CAL-N/CAL-B and the rubric above | Qualitative self-check reproduces all annotated judgments and their rationales. | Same agent authored examples and annotations. This is a rubric consistency check, not an independent judge call, accuracy measurement or calibration pass for the eventual judge. |
| `independent-calibration-v1` | Separate GPT-6 Astra reviewer; examples with expected annotations withheld | Pending. Preserve actual answers, session/model identity and comparison before production scoring. | No judge calls or actual target outputs have been assessed in this preparation record. |

## Handoff and completion conditions

The main experiment owner reports comparison-04 completed with a failed candidate and reports all seven harness tests passing after removing the leaked field. This reviewer independently checked the corrected export and context construction; test execution was performed by the owner. Freeze the tutor manifest and plan, record actual gap counts, run the normal tutor jobs, and inspect the allowlisted blinded package. Target generation may begin before judge calibration. A separate reviewer must pass calibration before judging production outputs using the frozen rubric. Preserve raw judgments before unblinding. The experiment owner then reconciles all 126 planned slots and reports paired results and remaining scope gaps.

The source classifier candidate's own verdict remains attached to its classifier evidence. No result in this preparation document accepts a classifier candidate, establishes tutor accuracy, or verifies deployment.
