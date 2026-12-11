# Production-case progress repair

Intent: establish whether the current classifier prompt and revised knowledge points fix incorrect learning credit, then test the tutor against the resulting progress.

Updated: 2026-12-07. Integration baseline: `34877bd`. Placement continues the user-authorized `evals/promptfoo/tutor-classifier-agreement` experiment root.

## Authority and scope

Use [knowledge-point principles](../../../../_bmad-output/initiative-platform-baseline/constitution-content/knowledge-point-principles.md), the latest [KP revision inventory](../2026-12-07-kp-overlap-cooperation/KNOWLEDGE-POINT-REVISIONS.json), and existing [AI behavior specifications](../../../../tutor-system/docs/ai-behaviors/). This plan supersedes the older experiment's field-aggregation scoring for this new run only. Coverage is the classifier's semantic judgment of each whole point. Existing historical results retain their original definitions.

PR #132 head `6cd46daa9aea75042ef74db99b5896b5b78d322a` supplies selected candidate 08. Its development improvements and unchanged unseen accuracy are prior evidence, not acceptance on these revised KPs. Runtime prompt content in this worktree matches that PR. The revised inventory contains 33 points across seven scenarios; General Scam Indicators remain outside this changed inventory. Cyberbullying KP5's OR alternatives follow the current candidate as an explicit experimental interpretation, not a claim of separate owner approval.

## Behavior requirements

- R1: Credit only the assessed learner's own evidence. Tutor teaching, other learners and bare acknowledgments supply no missing knowledge (KP-P8, existing learner-evidence rules).
- R2: Judge each actual requirement and accept equivalent demonstrations, including short contextual answers. A required observation and action both need evidence; an observation-only point needs no invented action (KP-P1, KP-P6, KP-P8).
- R3: Preserve distinct targets. An answer about the wrong object, or one safe remedy, cannot complete unrelated points (KP-P1, KP-P2).
- R4: Combine valid prior evidence from the same learner with relevant new evidence. Apply existing eligible transitions to the LLM event; an unrelated current answer cannot advance on history alone (existing progress contract).
- R5: Tutor decisions must reflect demonstrated learning and remaining tasks. Evaluate normal tutor inputs and generated progress; expected labels are evaluator-only (existing tutor behavior specifications).

## First comparison

Hold revised KP texts, exact production histories, learner identities, initial pending state and provider settings fixed. Compare the pre-PR132 classifier prompt with selected candidate 08. This isolates the prompt effect under the revised curriculum; it does not estimate the effect of changing the KPs.

An independent GPT-6 Astra labeler selects 21 production turns across all seven inventories, including known failures and contextual positive controls. Labels cover every whole KP and cite learner-owned evidence. Full private input/output pairs stay in ignored `raw/`; tracked manifests retain source identifiers and hashes. Production cases are exposed regression evidence, not unseen holdouts. Another independent review must resolve consequential labeling ambiguity before acceptance.

Use the actual classifier handler, qwen3.5-flash, temperature 0, max_tokens 2400, thinking off, JSON response format and existing three-vote/format-repair policy. Preserve settings from source and reject drift. Run three repetitions per arm. Freeze cases, prompts and settings before execution; resume only identical inputs. Retain provider failures rather than changing settings or dropping cases.

Score whole-point event classification and resulting status. For this pending-state diagnostic the declared macro-F1 classes are `no_event`, `initial_signal`, and `demonstrated_understanding`; unexpected predictions remain failures and are reported. Report confusion matrices, per-class precision/recall/F1 and macro-F1; zero denominator scores are zero and unsupported classes are disclosed. The required partition is `production_regression`, including its positive controls. Report each repetition, pooled results and fixed two-/three-member ensembles across repetitions 1/2 and 1/2/3; ties abstain and count as missed reference labels. The handler's internal three votes are separate diagnostics. Also report false covered, missed covered and resulting-status accuracy using the production transition reducer. Strict diagnostic gates: macro-F1 > 0.90, zero false covered across all cases, no baseline-correct positive-control regression, and no missing/invalid final outputs. Missing records stay in the denominator as errors. These gates cannot be relaxed after results are seen.

Exact baseline prompt source: `63d01e5a1f8899193bb129812888627cc3904a04`. Only its system-prompt literal replaces the candidate literal in the baseline arm; both arms use identical current runtime and evidence-message builders.

## Subsequent work and acceptance limits

The first comparison starts at pending with full earlier learner evidence. It cannot establish longitudinal progress correctness. Follow with sequential replay using each arm's own propagated progress, then normal tutor calls using that progress and full inventories. Record readiness/context reconstruction gaps explicitly. Tutor semantic judgments require an independent calibrated evaluator; agreement alone cannot pass either model.

Use observed failures to choose minimal prompt refinements and obtain independent audits. Freeze a candidate before new independent holdouts; once exposed they become regressions. Final acceptance requires all known production failures, positive controls, state transitions, tutor correctness and eligible holdouts. The first 21-turn comparison is diagnostic, not the complete production gate. No release is claimed by these local experiments.

## Changed factors and provenance

- Classifier prompt: old production baseline versus PR132 candidate08; the only varied factor in the first comparison.
- Curriculum: revised33 KP candidate used in both arms. Historical replay is counterfactual under this curriculum.
- Evaluator: GPT-6 Astra replaces Claude Opus5.5 under the user's explicit instruction after the prior provider limit. Historical judge results are not pooled with these labels.
- Sampling: bounded production regressions and controls, not random population sampling or an untouched test set.
- State: pending snapshot for the first diagnostic; sequential state propagation is a separate required check.

Raw source SHA-256: phishing `5d3d7368e9f20f84e5c12b805cd939ec51795b1b9af438a6a12d364faef4de74`; supplement `94b2f5728cf055c31d3e7f1a8c0096dc4d4b7c31b1f29611428a327624c84687`. Source paths, settings, commands, actual outcomes and remaining gaps belong in `experiment_log.md` and the per-run manifest.
