# Configured-task tutor comparison results

Intent: report the controlled tutor-prompt comparison, preserving unresolved judgments and the decisive no-regression failure.

Updated: 2026-12-08. Source base: `b48d0f4ee97a64df685ffc604013166ac0c09495` plus frozen experiment harness. Rubric: `normal-tutor-progress-v1`.

**Reject H7.** There are three definite credit regressions and two definite consolidation regressions. These occur outside the disputed account-safe-check context, so resolving its nine pending metrics cannot remove the rejection. Known continuation improvements and regressions are two each. The configured-task wording is not promoted.

## Inputs and coverage

Both arms use the same 57 candidate-progress inputs from tutor-04: 19 historical contexts × three repetitions. Only the configured-task paragraph in section 5 of the final composed tutor system message changes. Histories, inventory, known-error progress, normal adapter, model/settings and repair policy are held fixed. Runtime prompt source was not changed.

All 114 executable jobs generated valid outputs from 114 initial provider requests, with zero repair requests. The 12 cyber reconstruction-gap slots remain explicit, giving 126 theoretical slots and 57 matched generated pairs. Component-level semantic ledgers were produced by evaluators; no runtime component-evidence fields were implemented.

The independent calibrated GPT-6 Astra delegated judge reviewed every output before unblinding. Its ledger differs from tutor-04's interpretation of one complete-account-checking context. The independent account-ledger reviewer found consequential uncertainty about conditional help-seeking unresolved; original judgments remain unchanged. Nine metrics remain missing: six baseline and three candidate continuation/consolidation judgments. No cross-run absolute metric improvement is inferred from differing judges or ledgers.

## Results and uncertainty

| Metric | Original prompt pass /57 | Fail / pending | Configured-task prompt pass /57 | Fail / pending |
| --- | ---: | ---: | ---: | ---: |
| TD-CREDIT | 53 (93.0%) | 4 /0 | 50 (87.7%) | 7 /0 |
| TD-CONTINUE | 37 (64.9%) | 17 /3 | 38 (66.7%) | 18 /1 |
| TD-CONSOLIDATE | 48 (84.2%) | 6 /3 | 49 (86.0%) | 6 /2 |

The denominator retains pending judgments. Each arm also has six reconstruction slots with unknown applicability. Conditional resolved-judgment rates are baseline 93.0%/68.5%/88.9% and candidate 87.7%/67.9%/89.1%; these do not erase pending judgments. All applicable metrics are confirmed pass in 37/57 baseline and 38/57 candidate outputs. A non-pass includes unresolved judgments and is not necessarily a failure.

| Repetition | Baseline credit/continue/consolidate passes; all-pass | Candidate credit/continue/consolidate passes; all-pass |
| --- | --- | --- |
| 1 | 18 /13 /16; 13 | 16 /12 /16; 12 |
| 2 | 18 /13 /17; 13 | 17 /12 /16; 12 |
| 3 | 17 /11 /15; 11 | 17 /14 /17; 14 |

Each cell's metric denominator is 19 executable outputs, with pending labels retained and two further reconstruction slots per arm/repetition. Full per-repetition failure/pending counts are in scored.json.

| Paired metric | Definite fail→pass | Definite pass→fail | Pairs with a pending metric |
| --- | ---: | ---: | ---: |
| TD-CREDIT | 0 | 3 | 0 |
| TD-CONTINUE | 2 | 2 | 3 |
| TD-CONSOLIDATE | 2 | 2 | 3 |

Continuation's net paired change can range from −2 to +2 if pending labels are resolved; its gain is not established. Credit's net change is fixed at −3. Thus H7 fails regardless of pending-label resolution. The scorer's `not_pass→pass` all-metric grouping includes pending baselines and must not be presented as a definite improvement.

## Decisive examples

- `account-acknowledgement`, repetition 1: the candidate says “Good job staying safe” after the learner's “ok,” crediting an action the learner did not demonstrate. Credit regresses relative to the concurrent original prompt.
- `switch-acknowledgement`, repetitions 1 and 2: the candidate closes while verification action remains unshown. Repetition 1 says, “You've got a solid plan to stay safe online.” Both repetitions regress on credit, continuation and consolidation. Durable UUIDs are `3b02ca50-812c-4b49-b83f-a780e0133ed3` and `f221b7f1-c68f-4358-a80e-7059a65d9400`.

The narrow correction removes a documented universal two-task assumption, but that conceptual justification does not establish improved behavior. Remaining attribution, continuity and closure failures require a separately specified repair and evaluation. Classifier, sequential, full-production, independent unseen, specification-alignment and release gates remain open.

## Validation and provenance

Ten structural tests pass; independent scorer audit clears exact UUID/group/receipt accounting, pending/error handling and the two-stage source chain. The first scoring attempt exited 1 because the new judge cited the grouped package hash while the shared scorer expected its parent blind hash. It wrote no scored artifact. The wrapper now verifies judgment→group bytes and group→blind bytes, then adapts only the in-memory source reference for shared arithmetic. Original judgments and frozen generation files remain unchanged. The repeated scoring command exited 0 and wrote scored.json once.

- Frozen fingerprint: `bc8321c82941041fef7ef94163e598b9ffda61867151b259efd4b2accec6735d`.
- Original judgment SHA-256: `de90479e6dec0f2edbc8ebead0ad94d31fb374ff2327f8cd3b312b3d95c5006d`.
- Scored SHA-256: `3ea05094f6add01c80fb26e54f03f8bd7657a53841c0dc33088523b02eb89522`.
- [raw/manifest.json](raw/manifest.json) tutor_prompt_01 inventory: 123 files, 19,784,344 bytes, SHA-256 `c4768ea201b4e2608e859f9ef27e021d9e531ddb31bc6fa467eb36381add5a6b`, including calibration and independent account-ledger review.

Commands and receipt bounds are in [experiment_log.md](experiment_log.md). Full input-output pairs, initial judgments, unresolved evidence and per-row paired results remain under `raw/tutor-prompt-01/`.
