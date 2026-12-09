# Candidate12 bounded screen results

Intent: record the six-case rejection screen, actual expenditure and reproducible evidence before another prompt revision.

Updated: 2026-12-09 UTC (2026-12-08 local). Run source base: `f7e5e8aae483a1cd2d697b104bfae25802d00370` plus the frozen experiment-local patch and harness. **H9 rejected:** two false-credit decisions were repaired, but the contextual photo-check decision remains wrong.

## Results

| Measure | Saved candidate08/qwen3.8 baseline | Candidate12 |
| --- | ---: | ---: |
| Correct whole-point events / all points | 24/27 | 26/27 |
| False covered | 2 | 0 |
| Missed covered | 1 | 1 |
| Invalid or missing final outputs | 0 | 0 |

The unchanged references score all configured points across six full-history cases. `itunes-bare-no` point 0 changes from `demonstrated_understanding` to the reference `no_event`; `movie-publish-afterwards` point 1 changes from `demonstrated_understanding` to the reference `initial_signal`. `location-photo-check` point 1 remains `no_event` in all three internal votes, versus reference `demonstrated_understanding`. The learner's contextual answer `any defining charecteristics` is still missed. No baseline-correct point regresses; the three ordinary/control cases are unchanged. Point indices here are zero-based.

This fails the preregistered requirement to correct every target. The two improvements do not establish acceptance. The cases are exposed development regressions; one repetition and reuse of an earlier baseline leave temporal provider variation uncontrolled. No new baseline or judge API calls were made.

## Execution and expenditure

Commands 26–28 in [experiment_log.md](experiment_log.md) ran exactly as planned, each exit 0, from the repository root using Node v22.12.0, `login=false` and the existing environment/provider configuration. Freeze: `2026-12-09T02:58:21.570Z`; candidate receipt bounds: `2026-12-09T02:58:31.918Z`–`2026-12-09T02:58:44.653Z`; report: `2026-12-09T02:59:05.534Z`. These are artifact/receipt times, not exact process launch/exit timestamps, which were not captured. Run session: `92515`.

All six candidate jobs completed with 18 provider requests, zero repairs and zero dispatch-uncertain reservations, within the 36-call cap. Actual response usage sums to **68,940 prompt tokens + 3,060 completion tokens = 72,000 total tokens** across all 18 response receipts. No dollar estimate was measured. Five mechanical harness tests passed, as reported by the orchestrator; these do not measure semantic accuracy. [Independent review](CANDIDATE-12-REVIEW.md) cleared the frozen screen before calls.

The sole experimental change is the evidence-boundary insertion into candidate08's system prompt. qwen3.8-flash, temperature 0, max_tokens 2400, thinking disabled, JSON output, three internal votes, two format attempts, one transport attempt and 90,000 ms timeout remain fixed. Full inventories, histories, gold references and reducer remain fixed. No runtime component-evidence fields were implemented or tested; all-point event accuracy was assessed against the existing references.

## Evidence and identity

Results address: [raw/screen-12/report.json](raw/screen-12/report.json). Raw directory: `/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/tutor-progress-prompt-repair/evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/screen-12`. Run ID: `screen-12`. Generation commands: Commands 26–28 in the experiment log. The 45 raw files total 4,597,966 bytes. Inventory SHA-256 is `64af0a5f91d1edb042b27ab8c469dfbfd38f165241dd8fc62c1cf0ffb4d3bcb7`, over sorted recursive files serialized as `sha256 + space + byte_size + space + path_relative_to_screen-12 + newline`.

| Identity | SHA-256 |
| --- | --- |
| Frozen fingerprint | `5968ad279d95ab9d640034d7aed2b093f5425d9dbbc860d3084921e25934d446` |
| frozen.json bytes | `001a79c15ac84602fd5653b6e7038c3645c219f0f9be6b92d06042e979854e38` |
| report.json bytes | `bcfc3d920a36a71a63977d50b537806e12359826bb42c9fbdc4baaf51b485c2a` |
| Selected cases | `64779bc2881afaa9fe119608560300194e8ee2bda5aba9d276fb95909385f95c` |
| Baseline prompt bundle | `2ba3b0cf88c7a0726ec06ec83d8ed3761102f4b04cc678fd11d0e075e826d976` |
| Candidate prompt bundle | `3e692aca84b7d8576f459b8c00b73dd1c050c6eac6dba6a952b57ffbaf710a0d` |

Full input-output pairs are preserved in `frozen.json`, `candidate/<case-id>.json` and `provider-attempts/<slot>.{request,response}.json`; frozen baseline entries retain the original saved receipt paths/hashes and receipt contents. `candidate/location-photo-check.json` preserves the unresolved qualitative example and all three member decisions. The frozen artifact also hashes the exact patch, plan, review, harness and dependencies.

## Next research direction

The remaining contextual-answer miss motivates a separate candidate13 question: does requiring an explanation to reconstruct the contextual answer and cite earlier learner-owned evidence before mapping requirements recover this target while retaining the two repairs? Retain candidate12's insertion, the same six cases, unchanged gold/settings and saved baseline; change only the explanation instruction. Preregister and independently review before any calls, with the same 18 initial/36 maximum requests and no new baseline/judge calls. This is a proposed bounded follow-up, not an executed result or broader validation.
