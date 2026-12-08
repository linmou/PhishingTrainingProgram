# Independent classifier model diagnostic review

Intent: verify that the proposed experiment isolates classifier model identity and preserves semantic references, runtime interpretation and failure accounting.

Updated: 2026-12-08. Status: design and mechanical harness clear for diagnostic freeze/run after experiment-owner preregistration. Reviewer: delegated `stateful_review` agent.

## Design assessment

The proposal changes qwen3.5-flash to qwen3.8-flash while holding candidate08 prompt bytes, corrected cases, configured inventories, initial pending state, full histories, reference labels, output contract and transport settings fixed. Testing model sensitivity is justified after prompt refinement has not established reliability; the design does not assume the model change will fix semantic or formatting failures.

Direct inspection confirms `tutor-system/.env.example` documents qwen3.8-flash as OAI_MODEL. The comparison-04 source manifest contains 21 cases and freezes the classifier at qwen3.5-flash, temperature 0, max_tokens 2400, thinking disabled, JSON object response format, three member votes and two format attempts. Its transport policy is one transport attempt with a 90000 ms timeout. The proposed settings preserve these factors apart from model identity. The source records baseline prompt commit `34877bdc745f5623c984decbb1b53a2d5f1659d6`; the model experiment must copy that baseline snapshot identically into both model arms.

Three repetitions of 21 cases in each of two arms yield 126 handler jobs. The source includes 98 configured points, yielding 294 production-majority item judgments per arm. Three member votes and format repairs can produce more provider requests than handler jobs; those counts need separate reporting. The planned two/three-repetition ensembles are evaluation summaries, not additional production votes.

The hypothesis retains the original strict gate rather than accepting an average improvement: ensemble macro-F1 greater than 0.90, zero individual false coverage, no baseline-correct positive-control regression and valid final outputs. Errors must remain in the denominator and prevent acceptance. Semantic references remain fixed; the model cannot define its own gold.

## Interpretation limits

The set is exposed and counterfactual, with pending snapshots rather than chronological learner-state propagation. A passing result would show the fixed prompt performs differently under the two model configurations on these cases; it would not identify why, establish unseen generalization or authorize production promotion. Sequential progression, tutor behavior, independent holdouts, all known production failures, specification alignment and the repository release gates remain distinct requirements.

The inherited scorer measures production-eligible/applied event labels, including in its member diagnostic. An ineligible raw event can normalize to `no_event`; this differs from the stateful experiment's raw-vote semantic metric. Raw model responses remain available for inspection, but these event scores alone do not establish raw-event correctness. Keeping that scorer fixed preserves the declared model comparison. Errors and abstentions remain explicit; missed coverage includes unavailable expected-covered outputs under the inherited definition and must not be described as exclusively observed under-crediting.

## Mechanical audit

Reviewed `model-replay.cjs`, its tests, and the unchanged classifier replay's input, execution and scoring paths. Seven mocked tests passed independently using the real local production handler and reducer. Tests verify model-only settings and identical prompt bundles/cases, identical per-vote inputs, actual three-vote execution, two format attempts per member, raw invalid-output retention, transport/settings failures, complete planned denominators, unchanged gates, immutable resume/report and model/source drift rejection.

The baseline source bundle is cloned into both arms; no live prompt rewriting occurs. Exact case and prompt-bundle hashes are checked at freeze and execution. The baseline classifier settings are validated against the complete expected configuration, and candidate settings differ only in model identifier. Runtime checks the adapter's actual requests against recorded provider requests and verifies provider-reported request settings. A request mismatch becomes an error, retains the handler's original result for diagnosis and cannot acquire a successful negative label. Actual calls, settings, timestamps and errors are saved.

Input construction allowlists learner/history/scenario/inventory fields and initializes all items pending. Reference events/reasons stay outside classifier input. The frozen manifest pins source labels, model configuration, dependencies, this plan and this review. Receipt model/source identity and content hashes are checked before resume or scoring; writes use exclusive creation. Failed and absent jobs remain in scorer denominators. The completeness gate requires valid outputs in both arms, and a positive-control regression is assessed against the matching baseline repetition.

The macro-F1 gate is inherited unchanged: greater than 0.90 for every non-aggregate partition, rather than merely the pooled set. The present source has one partition, `production_regression`. The remaining gates are zero candidate false coverage in individual handler-majority outputs, positive controls present, no baseline-correct positive-control regression and complete valid output. Fixed two/three-repetition ensemble scoring returns an error if any selected repetition is unavailable/invalid; it does not silently vote around missing evidence.

No implementation blocker remains for the reviewed artifacts. This reviewer is not a blind outcome judge. No real model calls have been made as part of this review; the passing tests use injected responses and do not measure model accuracy.

## Reviewed identities

SHA-256:

| Artifact | Hash |
| --- | --- |
| MODEL-DIAGNOSTIC-PLAN.md | `bc23a9823a3bad4b4f00b7aebee85a84b6c8701cf2bead044a0036685de49656` |
| model-replay.cjs | `611e20f4679d83b3467ec92d5a7889d2b4132ef387df5d19c831ca20d2d4a3f5` |
| model-replay.test.cjs | `3d39315fd4e3e5fd4326bd3c1d3e93b50f34ea7a7d43a8486a4ed244c4ffd4e8` |
| replay.cjs | `ca250addb4ad26db07c3efaf1e21951a60250f0c72219c48fbf97e3ad226bfb0` |
| raw/comparison-04/frozen.json | `f04beef2f06663fc2b2d2d77e72215b7a0edaa341dce0ae0b34a09b97e1dfd51` |
| Shared candidate08 prompt bundle, canonical hash | `2ba3b0cf88c7a0726ec06ec83d8ed3761102f4b04cc678fd11d0e075e826d976` |
| Shared corrected cases, canonical hash | `442387799124b4e2839f6d1e7fe99f8501c19b322216a67ce87c97c1ea999e90` |
| Source label artifact | `c8a6b2bca20c06d95260a4ff2d48831d44c9835307284612b577adcbd603cd3d` |
