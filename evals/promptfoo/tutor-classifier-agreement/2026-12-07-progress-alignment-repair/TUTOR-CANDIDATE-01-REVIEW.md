# Configured-task tutor candidate review

Intent: independently assess the narrow tutor prompt correction and paired replay mechanics before diagnostic calls.

Updated: 2026-12-08. Status: proposal and generation harness clear to freeze/run the bounded diagnostic; semantic scoring is a separate downstream gate. Reviewer: delegated `stateful_review` agent.

## Proposed change

The exact old three-paragraph section-5 block appears once in `activeTutorAgentPrompt.ts`. Its universal claim that every point has Observation and Behavior tasks conflicts with the revised inventory. Seven revised points have no Behavior task: Account Security Alert KP4, iTunes KP2/KP4, Contact Information Exposure KP1/KP3, Nintendo KP4 and Cyberbullying KP3. The cyber point uses `What to understand`; its actual configured meaning remains authoritative.

The replacement makes completion depend on the configured requirements and preserves recognition-before-action when both are configured. Current-point continuity, learner-led changes, protection, contextual interpretation, one next target, scenario relevance and safety priority remain present. Contradiction reopening, evidence ownership, semantic equivalence, disclosure limits, participation mode and output format remain outside the changed block. The yes/no rule remains a separate factor. No phrase in the replacement selects a particular case answer or adds an evaluator-derived missing target.

This is a defensible diagnostic correction. It does not establish that the universal-task assumption caused observed premature closure, false credit or redundant retesting. Other unchanged instructions and supplied progress can still produce those failures.

## Comparison and interpretation

The proposed 57 frozen candidate-progress jobs form 19 production-derived contexts with three independent tutor repetitions each. Pairing each exact history, inventory, progress and settings with the original and revised tutor prompt gives 114 executable generation jobs. Repair attempts can make total provider calls exceed that number. Twelve theoretical paired cyber slots remain reconstruction gaps and must remain visible outside executable coverage.

Fresh generation in both arms controls the prompt comparison more directly than comparing new candidate outputs against the older tutor run. The known classifier errors are held fixed, so any measured difference concerns tutor behavior under those inputs. The experiment remains a fixed-history, exposed regression diagnostic; it does not measure conversational learning, independent generalization or classifier improvement.

The unchanged normal-tutor-progress-v1 rubric distinguishes credit, next task and consolidation. Full-history learner evidence must govern judging, and unavailable responses must stay in planned counts. Paired improvement/regression reporting and the proposed no-regression hypothesis are appropriate for this bounded diagnostic. This reviewer has inspected the tutor prompt and annotated calibration examples, and must not act as the blind output judge.

## Documentation alignment

T02 in `tutor-behavior-specification.md` still says to demonstrate "both of its tasks"; T02.2 likewise describes recognition then action unconditionally. T02.1 already makes its two-component rule conditional on a point having both components. The configured-task correction fits the actual inventory and the specification's rejection of invented curriculum, but T02/T02.2 require the same qualification before production promotion. This is documented authority debt, not evidence that absent behavior tasks should be invented during the diagnostic.

## Review identities

At proposal inspection, SHA-256 of `activeTutorAgentPrompt.ts` was `8b0ca9067264b76414c452171a1c469f9dceb4d8961b0fa9ca7b37fcb6de059c`. The replacement was 863 characters before and 945 after. The inventory source is the previously reviewed `KNOWLEDGE-POINT-REVISIONS.json`, SHA-256 `8981cf06f08c2cdc3a37fda49248d947aa592cc73054db1213abb9539e6ee16c`.

Final reviewed SHA-256 identities:

| Artifact | Hash |
| --- | --- |
| TUTOR-CANDIDATE-01.md | `49bc1fccbc1f4361823b92bb1b18089f49753efabd7f3375d813e77c9fee417f` |
| tutor-prompt-replay.cjs | `7a0a23d1e0a8a60956275d1b7436e0d458229668ae9e141e942b1428072e82b8` |
| tutor-prompt-replay.test.cjs | `db6cd4bb4d2f4a03780923627ec48a0f8ad7238a0155a22df6cdca67577abe8e` |
| TUTOR-DIAGNOSTIC-PLAN.md | `77800e66527590ee4fd087defa5d9203ef01970216981f932c19384826c6e429` |

## Mechanical generation gate

Seven mocked tests passed independently against the normal local tutor adapter. They cover single exact section-5 replacement with other bytes preserved, complete/unique source repetitions, paired request identity, production settings, repaired malformed/truncated output, transport failure, altered request rejection, randomized blind export isolation, full missing/failed slots, and hash-checked resume without retrying preserved failures. Source-manifest metadata independently confirms 57 candidate jobs, 19 distinct contexts, zero candidate job gaps and two reconstruction gaps.

The room system prompt carries role and inventory; the active tutor policy is appended during production composition. The harness correctly edits that final composed system message through the existing adapter hook. Freeze captures baseline requests with an injected fixture response, requires the literal replacement exactly once in section 5, and pins both initial and production repair messages. Runtime verifies those exact messages on every attempt, checks actual adapter request settings and provider-reported requests, and retains raw attempts. The revised policy remains present during repair.

The paired target inputs use the same source history, configured items, generated progress, room settings and tutor settings. Evaluator fields stay separate. Freeze validates original adapter source hashes and selected classifier receipts, then includes this review, the proposal and unchanged rubric. Resume validates receipt identity/content hashes. Generation totals distinguish job slots, failures and actual provider attempts including repairs.

Blind export contains every executable slot, including explicit missing/failed placeholders, with random IDs and no prompt-arm, classifier-progress, source-job or gold labels. The separate key retains pairing metadata and the two reconstruction gaps. Full attributed learner history remains available for evidence-led judging.

No generation blocker remains for the reviewed hashes. This harness provides freeze/run/blind export, not a semantic scorer. Independent calibrated judging and a separate failure-aware scorer audit must complete before interpreting results; judgments must be frozen before unblinding. This review made no real target calls and does not establish behavioral accuracy or production acceptance.
