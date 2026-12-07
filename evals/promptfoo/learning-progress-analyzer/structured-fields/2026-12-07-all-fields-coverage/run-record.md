# Structured-field classifier evaluation record

Intent: preserve the measured comparison, failed acceptance gates, and remaining risks for the structured learning-field implementation.

Updated: 2026-12-07. Original baseline: `164fed6f`. Final evaluated prompt SHA256: `5452d3a563601ee7b3671604f223247100ef734c80b0894e37570df359b266f7`; final shared helper SHA256: `5bd3176d138ddd576518410947262f3802a5983f5fc08af3604c0405e04a314b`.

## Decision

**Benchmark acceptance failed.** The fourth candidate fixes the observed recovery stall and obtains correct whole-point coverage on all 12 ecological and two recovery cases. It incorrectly completes three of 12 independently authored final holdouts, in all three repetitions. Field-level diagnostics also identify unsupported contradictions on observation-only ecological answers. Valid JSON and structural all-field checks do not establish correct semantic evidence.

Execution used 606 provider calls, including earlier failed candidates, 15 contract-only repair attempts, and three diagnostic ablation calls. The caller explicitly revised its initial internal 500-call/three-candidate checkpoint to at most 750 calls and one additional candidate after a controlled diagnostic. Acceptance thresholds were unchanged. No deployment or hosted database mutation was performed by this evaluation task.

## Final comparison

Production model settings, verified by the caller through Supabase MCP: qwen3.5-flash, international DashScope OpenAI-compatible endpoint, temperature 0, max_tokens 2400, thinking disabled, JSON-object output, no seed. Three distinct generations per case; fixed two- and three-member aggregation. The candidate votes independently by field/verdict, then derives complete-point coverage from every required field. Missing/invalid outputs remain in denominators. No semantic retries or best-run selection.

The final set contains 26 cases: 12 ecological product-template cases, two synthetic development recovery cases, and 12 fresh independent synthetic holdouts. The unchanged baseline and candidate received the same full task meaning and dialogue. Forty-two baseline development records were reused after exact source/settings/input/request equality checks; 114 new requests supplied the other records. Full raw requests, responses, settings, source snapshots and confusion matrices are in `output/candidate04/`.

| Partition | Distinct cases | Baseline three-member macro-F1 | Candidate three-member macro-F1 | Required candidate threshold |
| --- | ---: | ---: | ---: | --- |
| Overall | 26 | 0.730370 | 0.880184 | > 0.90 — fail |
| Ecological | 12 | 0.828571 | 1.000000 | > 0.90 — pass |
| Recovery development | 2 | 1.000000 | 1.000000 | > 0.90 — pass |
| Independent holdout | 12 | 0.580420 | 0.748252 | > 0.90 — fail |

For this final candidate each individual repetition, pooled individuals, the two-member ensemble, and the three-member ensemble have the same whole-point macro-F1 in each partition. All individual scores clear the declared 0.70 threshold, but the strict ensemble and hard-constraint gates fail. Pooled results contain 78 candidate observations; each ensemble has 26 decisions. The three-member ensemble makes 23/26 correct coverage decisions. All three members share the same three errors, so voting supplies no gain on these failures.

| Supporting / hard gate | Result |
| --- | --- |
| Complete manifest | 156/156 baseline-plus-candidate records present |
| Validity | 156/156 first attempts valid; no final-candidate repair needed |
| Zero false complete coverage | Fail: 9/78 individual candidate records and 3/26 ensemble decisions are false complete |
| Semantic pairs | Fail: final pair `fp4` has an incorrectly completed negative member |
| Comparable primary non-regression | Pass on all frozen partitions/views; this does not waive minimums or hard gates |
| Independent refinement audit | Changes required; see `audit-candidate04.json` |

Secondary field-verdict three-member macro-F1 is 0.660684 overall, 0.841270 ecological, 1.0 recovery development, and 0.704907 final holdout. This is a separate multiclass diagnostic, not a baseline-comparable metric. Both partial-reference fields in the final holdout are misclassified as demonstrated. Whole-point binary correctness masks some wrong field decisions, including unsupported contradictions which could reopen existing progress.

## Failure mechanism and scope

The final false-complete outputs show two concrete mechanisms. A learner saying they will deny browsing-history permission and uninstall an extension is credited with an unstated explanation of why that data is unrelated to the extension's function. Two other answers perform only part of a configured conjunction: denying permission without removing the extension, or covering patient names without covering appointment times. The model nevertheless reports the behavior field as demonstrated. The independent [post-run label audit](final-holdout-label-audit.json) confirmed all three frozen labels and all nine erroneous generations. No gold was changed.

The ecological field audit found that “trying to scare me” can be misread as the learner failing to remain calm, producing a behavior contradiction from an observation about attacker intent. It also found undercrediting a valid behavior because observation was missing. The failure is inside semantic field judgments; the structural all-fields consumer cannot correct a falsely demonstrated field.

Earlier candidates exposed distinct failures. Candidate01 emitted missing fields with empty evidence quotes; four outputs remained invalid after the production repair. Candidate02 fixed validity but failed an action-only holdout and the recovery probe. Candidate03 improved the held-out coverage slice but still suppressed a substantive current repetition while the item was partial. Removing only stored `field_evidence` in a three-call controlled ablation changed that recovery result from 0/3 to 3/3 correct, supporting the specific input-interference hypothesis. Candidate04 therefore leaves saved proofs with the server and asks the model only for current-message judgments. Its successful recovery does not imply broader field-sufficiency correctness.

## Provenance and limits

All old case files/assertions and historical results remain preserved. The old `current.cjs` snapshot loader was updated to include the newly shared prompt and field helper; its two original tests pass. The historical analyzer unit suite passes 23/23 and the new scorer tests pass 5/5 after aligning the final helper's revision parameter. These are deterministic compatibility checks; a fresh full legacy live benchmark was not run.

The original holdout set was independently authored before target/development exposure, then retired when its feedback informed refinement. Candidate03 and candidate04 each used separately authored replacement sets. The final 12-case file hash is `f409b1c89cc2a06526073ba33d9ae509d5fceb0577513961eae5775d300ef061`. Source files, full inputs and outputs remain in ignored local artifact storage; manifests and the experiment log retain locations and hashes. Cases are purposively selected boundary probes, not a population sample. Reference labels apply explicit user policy and independent agent review; separate item-by-item human adjudication is not claimed.

This benchmark exercises one target at a time. It does not establish full-inventory scaling, learner outcomes, or deployed SQL lifecycle conformance. Product tests and release acceptance remain caller-owned. The final helper's revision validation was included in candidate04's source snapshot and scorer projection; the model receives no persisted field proofs, while the server retains them for accumulation.

## Next action

Retain the failed release gate. Review the confirmed field-sufficiency and false-contradiction failures before designing any further candidate. Any new refinement needs a declared hypothesis, preserved failures, fresh comparable baseline inputs when the contract changes, and independent holdouts after exposure. No further provider calls were made after candidate04 within this task.
