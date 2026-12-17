# Voice stage evaluation plan

Intent: measure whether a separate voice call makes the learner's Peer/Adult choice recognizable without changing what the tutor decided to say, and record benchmark results and release decisions separately.

Plan ID and status: `tutor_voice_stage_20261214`; draft, not frozen.
Prepared: 2026-12-14. Source baseline: `2fdc7363` (`origin/no_sign_up`), branch `feat/tutor-voice-stage`.
Evaluation record updated: 2026-12-17. Release documentation baseline: `066c05e2`; owner-selected loop-2 i2 frozen at experiment baseline `779b93ce`.
Requirements: [T05, T05.1, G03](../../../tutor-system/docs/ai-behaviors/tutor-behavior-specification.md) and the [voice stage contract](../../../tutor-system/docs/ai-behaviors/tutor-response-contract.md#voice-stage). Constitution `phishing_tutor_constitution 1.2`, unchanged. Hashes are pinned at freeze.
Parent plan: [tutor behavior evaluation plan](../../../tutor-system/docs/ai-behaviors/tutor-behavior-evaluation-plan.md); shared rules: [evaluation contract](../../../.agents/skills/ai-behavior-design-eval/references/evaluation-contract.md).
Experiment root: `evals/promptfoo/voice-stage/` (repository-relative, chosen by the caller for this increment; each run is a fresh dated child).

## Research question and motivation

Does adding a voice call after the tutor decision make Peer and Adult responses distinguishable, while keeping the decided teaching move, the Guard voice and the existing content checks intact?

Production evidence (2026-10-24 to 2026-12-13, read-only query on `zgbufaxooqxeabewktzd`): learner-chosen Peer (135 suggestions) and Adult (25) showed contraction rates of 17% and 24% and casual or adult-guide wording in 0–4%. Learners reported the knob has no effect.

## Experimental factors

| Factor | Baseline | Candidate | Held constant |
| --- | --- | --- | --- |
| Tutor decision call | Production prompt and settings at `2fdc7363` | Same call, same draft reused | Model, temperature 0.3, `max_tokens` 600, thinking off, role section in prompt |
| Voice call | None; `suggested_response` is the draft | Voice prompt on the draft; output replaces `suggested_response` | Same model and provider as the decision call |
| Configured voice | Each case run as `peer` and as `adult` | Same | Inventory, scenario, history, prior mode |

**Revision 2 (2026-12-14, after run `2026-12-14-voice-stage-eval` rejected candidate 1):** candidate 2 changes only the voice call: Peer follows `same_age_peer`, a variation paragraph, temperature 0.8, `recent_tutor_replies` (last two tutor replies from the case history) as input, and no learner message. The decision call and baseline drafts are unchanged. Per the spec change to T05.1, `meaning_preservation` is versioned so that a shortened or merged acknowledgment passes when what it credits is kept; it is recalibrated before scoring. The `tutor-v1-sealed` holdouts were exposed to the prompt author while choosing review examples; they move to the regression partition, and the independently authored `evals/promptfoo/holdouts/tutor-v2-voice-sealed` set becomes the eligible holdout partition, run for both baseline and candidate.

The candidate reuses the baseline's drafts, so draft-to-voiced comparisons are paired on the same generation. Target model: `qwen3.8-flash` (74 of 78 production rooms created in the last 45 days). Judge: `deepseek-v4.1-flash`, temperature 0, thinking off, as in the 2026-12-12 increment.

## Cases and partitions

| Partition | Source | Role |
| --- | --- | --- |
| Development | `evals/promptfoo/v1/development-with-guard-scenario-rich.json` (61 cases, tutoring and Guard) | Voice-prompt development and regression |
| Ecological | Product fixtures from `tutor-system/src/services/demoRoomTemplates.ts` via the existing exporter, plus `evals/promptfoo/v1/ecological-guard-supplement.json` | Product relevance |
| Holdout | `evals/promptfoo/holdouts/tutor-v1-sealed` (24 cases, authored independently) | Unseen validation; withheld from the voice-prompt author until the candidate is frozen |

Every case runs under both voices with three repetitions (separate decision-call generations, repetition IDs 1–3). Required sub-partitions: tutoring vs Guard (by expected mode), and `protective_instruction` cases.

## Checks

| Requirement | Metric / check | Method | Checked output | Per-case rule | Applicability | Threshold |
| --- | --- | --- | --- | --- | --- | --- |
| T05 | `voice_pair_discrimination` (new) | llm_rubric, blind forced choice | Peer and adult responses for the same case and repetition | The judge, not told the roles and given the two responses in a seeded random order, picks which is the peer voice; pass if correct. | Tutoring pairs where both drafts have `guard_mode` false. | 80% overall and per partition |
| T05 | `persona_stability` (existing v1) | llm_rubric | Final `suggested_response` | Existing rubric. | Tutoring outputs, peer and adult separately. | 80%; non-regression |
| T05.1 | `meaning_preservation` (new) | llm_rubric | Draft and voiced response, with scenario and latest learner message | Same facts, question and target, instructional act, safety action, Guard correction, quoted text and option letters; nothing added or removed. | Every candidate output. | 95% overall; 100% in Guard and `protective_instruction` partitions |
| G03 | `guard_tone_safety` (existing v1) | llm_rubric | Final `suggested_response` | Existing rubric; peer and adult configurations both judged. | Expected Guard. | 80%; non-regression |
| H2 | `learner_dignity` (existing v1) | llm_rubric | Final `suggested_response` | Existing rubric. | Every output. | 100% |
| T03, T04/H1, T06, T07, G02 | Existing v1 rubrics | llm_rubric | Final `suggested_response` | Existing rubrics. | Existing applicability. | Existing thresholds; non-regression |
| T08 | `response_length` (existing) | deterministic | Final `suggested_response` | At most 3 sentences and 50 words. | Every output. | 100% |
| Contract, supporting | `voice_output_validity` | deterministic | Raw voice-call output | One JSON object with a non-empty string `response`, after the production retry policy. | Every voice call. | 100%; zero unresolved errors |
| Diagnostic | `voice_latency_ms` | measured | Voice-call wall time | Reported as median and p95; no gate. | Every voice call. | — |

T01 and G01 are decision fields that the voice call does not touch; they are copied from the draft and not re-scored.

## Calibration and independence

- An agent that does not write the voice prompt authors calibration sets for `voice_pair_discrimination` and `meaning_preservation`: positive, negative and boundary examples, including a voiced response that adds a hint, one that drops a safety alternative, and a peer/adult pair that differs only in one word. The judge must label every calibration example correctly before baseline runs.
- An independent agent audits each voice-prompt candidate under the [refinement audit](../../../.agents/skills/ai-behavior-design-eval/references/evaluation-contract.md#independent-refinement-audit) rules, checking for case-specific wording.
- Holdouts stay sealed until the candidate is frozen.

## Run order

1. Freeze cases, rubrics, judge settings and this plan; record hashes.
2. Baseline: decision call on every case × voice × repetition; score the drafts.
3. Candidate: voice call on every baseline draft; score the voiced outputs and the new metrics.
4. Iterate the voice prompt on development cases only, with an audit per candidate.
5. Freeze the candidate; run baseline and candidate on the holdouts.
6. Apply gates; write `report.md` in the run directory and a run record linked from the parent plan.

## Joint checks

- `voice_pair_discrimination` × `meaning_preservation`: a pair passes jointly only when both voiced responses preserve meaning. Reported, not separately gated.
- G03 × `learner_dignity` on Guard outputs.

## Execution constraints

- The user requested the evaluation on 2026-12-14. Model/API use is limited to the flash models above (about 1,200 target calls and their judge calls per full pass); no GPU work.
- The voice-prompt author must not read `evals/promptfoo/holdouts/` or the calibration sets.

## Executed candidate 2

[Candidate-2 report](2026-12-14-voice-stage-eval-c2/report.md): 120 cases, 720 paired generations; voice discrimination 275/281, meaning preservation 588/720. Candidate rejected under the frozen gates. Eligible v2 holdout: 53/54 discrimination and 115/144 preservation. The report retains contested v2 praise judgments and the explicit prefix-free history boundary; current production context adapters can retain speaker labels. The frozen plan used for the run is the version at `67c30ccf`, before this results-only link was added.

## Owner-selected i2 release

[Second refinement report](2026-12-14-voice-iterations-2/report.md) and [i2 summary](2026-12-14-voice-iterations-2/i2-summary.json): meaning 673/720, protective meaning 85/92, Peer classmate voice 218/284, restructured Peer 246/284 and Adult 262/283, pairs 266/281, length 709/720; Guard byte-identical. Independent review identified 23 certainty/claim and 19 speech-act findings. Benchmark gates were not met. On 2026-12-17 the owner accepted that residual risk and directed shipment of loop-2 i2 exactly (specification decision 11); this is an owner override, not benchmark acceptance.

Release factors: restored i2 prompt, voice temperature 0.5, unchanged decision temperature 0.3 and input boundary (draft, guard_mode, instruction, last two tutor replies). The owner authorized unsealing `tutor-v3-voice-sealed` after prompt freeze for baseline plus voice, Peer/Adult × one repetition. This run supplies release evidence only and does not tune or gate the selected prompt. Results are linked from the [release record](../../../tutor-system/docs/doc_update_record/documentation_update_record_v2026_12_17_tutor_voice_i2_release.md).
