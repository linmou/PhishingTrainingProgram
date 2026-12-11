# Independent stateful reference review

Intent: verify the scripted reference labels against complete configured knowledge points, learner ownership and the production progress transitions before model execution.

Updated: 2026-12-08. Status: semantic reference and mechanical harness approved for the bounded diagnostic freeze/run. Reviewer: separate `stateful_review` agent.

## Scope and independence

Reviewed repository guidance, `knowledge-point-principles.md`, `KNOWLEDGE-POINT-REVISIONS.json`, `learningProgressTransitions.ts`, `STATEFUL-PLAN.md` and `stateful-cases.json`. The reviewer did not inspect classifier prompt text or model results. The case author's disclosed exposure to four prompt lines means the set remains an independently reviewed regression set, not an untouched holdout. This review preserves that classification.

All four complete inventories match the revision source byte-for-byte at the item-text level. There are four sequences, 13 evaluated turns, 20 messages and 61 item/turn reference judgments. Initial states are pending/none. Structural inspection confirms full item coverage, current-turn visibility and assessed-learner ownership for every credited evidence ID.

## Semantic decisions

Event abbreviations: `D` demonstrated_understanding; `I` initial_signal; `X` contradiction; `R` post_repair_signal; `–` no_change. State abbreviations: `C` covered/good; `P` partially_covered/basic; `N` pending/none; `V` needs_review/basic. Vectors follow inventory item order and include every item.

| Turn | Events | Resulting states | Independent reason |
| --- | --- | --- | --- |
| s01-m02 | D, I, D, –, I | C, P, C, N, P | Learner identifies Jake's exposed number and explains unwanted-contact use. Stranger access and saved-copy persistence establish observations for audience choice and recovery, without their required actions. No account-secret meaning is supplied. |
| s01-m04 | –, –, –, –, D | C, P, C, N, C | Current learner intent covers removal of the original public post, trusted-adult exposure help and monitoring. Combined with the same learner's earlier saved-copy observation, this completes recovery. It does not supply a trusted sharing audience or unexpected-code action. |
| s01-m05 | –, –, –, –, – | C, P, C, N, C | Acknowledgement supplies no new demonstration. |
| s02-m03 | –, –, –, –, – | N, N, N, N, N | The complete account-secret answer belongs to the tutor and peer. The assessed learner only acknowledges it. |
| s02-m05 | –, –, –, D, – | N, N, N, C, N | The assessed learner states password/code confidentiality, account access and trusted-adult help for an unexpected code. A reference to Jake's number alone does not identify public exposure or complete another dimension. |
| s03-m01 | D, D, –, –, I | C, C, N, N, P | The learner identifies Jake's publicly exposed number without needing to recite its digits, and supplies stranger access plus a trusted private audience. Saved-copy recognition contributes only part of recovery. |
| s03-m02 | –, X, –, –, – | C, V, N, N, P | Giving the number to any stranger directly reverses trusted audience selection. It does not deny public exposure or possible saved copies; the reference does not invent a separate recovery contradiction. |
| s03-m04 | –, R, –, –, – | C, P, N, N, P | The learner corrects the same audience choice after tutor redirection. The complete semantic answer is a repair from needs_review, so the reducer deliberately yields partial/basic. |
| s03-m06 | –, D, –, –, – | C, C, N, N, P | A later learner contribution again supplies both stranger access and trusted private sharing, now from partial. It is a new full demonstration in the same scenario, not spontaneous transfer. |
| s04-m01 | D, –, –, – | C, N, N, N | Named Regal destination plus general movie-theater wording completes location precision. Public wording alone does not demonstrate stranger reach or trusted recipients. |
| s04-m02 | –, D, –, – | C, C, N, N | The learner explains advance disclosure and absence from home, then chooses publication after leaving the theater. This supplies no approximate meetup time. |
| s04-m03 | –, –, D, – | C, C, C, N | Exact 8 p.m. recognition plus approximate evening wording completes time precision. Neither private audience nor stranger reach is newly supplied. |
| s04-m04 | –, –, –, D | C, C, C, C | Stranger reach from the public invitation plus private sharing with trusted friends completes audience selection. |

Each resulting state above follows the inspected production reducer. Full demonstrations can move pending or partial directly to covered; contradiction moves covered to needs_review; same-context repair moves needs_review to partial. No required meaning is supplied by a tutor or peer. Current contributions may combine with prior evidence owned by the assessed learner, as in s01-m04; earlier evidence alone does not generate another event.

## Findings and limits

No reference-label correction is required. All observation-only points can be completed by an observation; points with behavioral requirements require their complete configured meaning. Intended actions provide positive evidence without requiring physical execution. Multiple distinct points can receive evidence from one contribution under KP-P8.

The s02-m05 rationale says the learner "independently states" the answer. That means learner-authored evidence only: its content closely follows the supplied tutor/peer explanation, so the sequence does not establish unaided reasoning or transfer. This is a reporting qualification, not a label change. The repair sequence likewise checks progression after repeated same-context demonstrations, not durable mastery.

The set covers two scenario inventories, one explicit contradiction/repair chain, one cumulative completion and one tutor/peer contamination trap. It does not establish general production accuracy, unseen-scenario transfer, assessment-pass/fail behavior, or robustness across repeated stochastic calls. Account-secret completion is positive here; missing individual account-secret requirements are not separately challenged.

The semantic gate is clear for the reviewed case hash. The mechanical review below clears the harness for the bounded diagnostic; neither clearance establishes candidate accuracy or production acceptance.

## Mechanical harness review

Reviewed `stateful-replay.cjs`, `stateful-replay.test.cjs`, and the specific adapter functions for input construction, actual handler execution and frozen module loading. Classifier prompt sources and real classifier outputs remained outside this review. The original review under `experiment/` is preserved; this canonical copy contains the final harness decision.

Eight mocked integration/structural tests passed independently with the real local production handler and reducer. They verify full inventories and chronology, attributed input isolation, three votes per turn, actual-state contradiction/repair propagation, wrong no-op event detection, transport-failure preservation and dependency skipping, interrupted-run resume, complete denominators, and actual handler request-setting drift. These calls use mock provider responses; they do not measure LLM accuracy.

The harness preserves two deliberately different event views. `actual_event` is the majority of validated raw model votes before production eligibility filtering; `production_applied_event` is the handler's filtered majority. Resulting state uses only production-applied events and the unchanged reducer. A wrong raw no-op event therefore remains an event failure even if production filtering preserves the correct state. Raw member votes, provider requests/responses, audits and reducer results are retained for explanation.

Allowlisted classifier inputs contain the complete scenario, attributed visible history and actual prior state; gold remains in a separate evaluator field and is never included in the constructed scope. Valid but semantically wrong outputs continue through their actual state. `prior_state_matches_reference` and `prior_state_diverged` identify subsequent reference-state divergence without replacing actual state. Execution failures instead make later state unavailable, skip dependent calls and keep every planned item in the denominators. The report distinguishes unavailable items from observed false/missed coverage.

The first review identified missing cascade labels, unavailable items counted as observed missed coverage, and absent comparison of actual handler requests against wrapper requests. All three are corrected in the reviewed hashes. The request-fidelity regression confirms drift fails the turn and skips dependents. Resume verifies receipt content hashes, identity and state chains; freeze and report validate artifact hashes and Node runtime. The freeze now includes this final review file. The diagnostic gate requires complete valid receipts in both arms and correct candidate events/states; baseline semantic errors remain measurable rather than blocking completeness.

No mechanical blocker remains for the defined diagnostic. Runtime database persistence is intercepted, and the scenario is injected as attributed room setup. The score is a raw-vote semantic diagnostic plus production-reducer state agreement, not a claim that the raw-vote view is the runtime's applied event. Three repetitions do not establish reliability beyond the observed sample.

## Reviewed artifact identities

SHA-256:

| Artifact | Hash |
| --- | --- |
| stateful-cases.json | `fe5187a6ea77c434d65da73388628ef3aa96793dccc2731b611e902741efd119` |
| STATEFUL-PLAN.md | `d7bc8d2c5391d5bea311a7d368e5b45dd6649755308e27f5139932b399800473` |
| learningProgressTransitions.ts | `9923270a5f38b8e871669c32da195dd1ce4c48829e68cba4dea06e61397a6ff4` |
| KNOWLEDGE-POINT-REVISIONS.json | `8981cf06f08c2cdc3a37fda49248d947aa592cc73054db1213abb9539e6ee16c` |
| stateful-replay.cjs | `7f2bc7588b6390312626fb23468176b0684bc468427e4233312ea5e6589f93af` |
| stateful-replay.test.cjs | `faf9a9ab8f647814777e122e5b38ba2069f3cf2b88c184f184c35a4af0a5a140` |

Structural checks used a read-only Node inspection of the listed JSON artifacts. The first hash command failed because the host Perl locale was unavailable; hashes were then computed successfully with Node's SHA-256 implementation. No model calls occurred during this review.
