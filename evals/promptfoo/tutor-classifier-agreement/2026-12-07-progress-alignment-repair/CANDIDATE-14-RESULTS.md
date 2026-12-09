# Candidate14 bounded screen results

Intent: preserve the rejected combined-instruction screen and its expenditure before choosing another experimental factor.

Updated: 2026-12-09. Source base: `aca43cda70a724da3715f2df8505e2438ef2d938` plus the frozen candidate14 patch/plan/review. **H11 rejected.**

| Measure | Saved baseline | Candidate12 | Candidate13 | Candidate14 |
| --- | ---: | ---: | ---: | ---: |
| Correct whole-point events | 24/27 | 26/27 | 26/27 | 24/27 |
| False covered | 2 | 0 | 1 | 2 |
| Missed covered | 1 | 1 | 0 | 1 |
| Invalid/missing final outputs | 0 | 0 | 0 | 0 |

Photo-check point1 is correct, but iTunes point0 and movie point1 receive unsupported demonstrated_understanding. Phone-exposed-information point0 newly regresses from demonstrated_understanding to no_event. Indices are zero-based. The 27-point/no-regression gate fails. The observations do not prove which instruction caused the changes.

Commands32–34 in [experiment_log.md](experiment_log.md) executed exactly as planned, all exit0 (orchestrator report), from the repository root with Node v22.12.0, login=false and the existing tutor-system/.env/provider configuration. Freeze timestamp: 2026-12-09T18:51:45.980Z; candidate receipt bounds: 18:51:46.354Z–18:52:02.143Z; report: 18:52:14.867Z. Exact process launch/exit times were not captured; these are artifact timestamps.

Six cases, one repetition and three internal votes used 18 provider calls, zero repairs and zero uncertain reservations. Total usage: **70,578 prompt + 4,228 completion = 74,806 tokens**. Screens12–14 used 54 calls cumulatively, within the registered maximum72. No dollar cost was measured. There were no new baseline or judge calls.

The only experimental factor was the frozen prompt-instruction patch. Full histories/inventories, 27 references, qwen3.8-flash and all registered inference/reducer settings remained fixed. Five mechanical harness tests passed as reported by the root; semantic accuracy comes from the real screen. No structured component-evidence fields were implemented or tested. This exposed, single-repetition screen with a historical baseline does not establish generalization.

Results address: [raw/screen-14/report.json](raw/screen-14/report.json). Run ID: screen-14. Raw directory: `/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/tutor-progress-prompt-repair/evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/screen-14`. Generation: Commands32–34. Full input-output pairs, individual votes and explanations remain in frozen.json, candidate/*.json and provider-attempts/*.json.

The 45 files total 4,726,780 bytes. Inventory SHA-256: `3e4e1bd2c3625ea5f6702abfa372f56cd0df9a5b9b35475282eb7853d1f689f3`, over sorted recursive files serialized as sha256 + space + byte_size + space + relative_path + newline.

| Artifact | SHA-256 |
| --- | --- |
| Frozen fingerprint | `418f95515c1f46c102524b2ec324d47d4659ec42591b90a05b299d283a4b460a` |
| frozen.json bytes | `8b104017c4fd1b88b64d45dcfa197ee6ccd6a35781326320046ff33947238894` |
| report.json bytes | `8501c7bd61b47e9b39f8be9a7d50dc8be54eef87eed1daafe3166c6defce98fd` |

The root's offline inspection found the preceding question and learner history already present in actual requests; no missing-input defect was established. Input adjacency remains only an untested possibility. Screens12/13 plateaued at 26/27 with different errors, and screen14 fell to 24/27 with an ordinary-control regression. Stop paid calls in this batch. Preserve candidate12 as the best zero-false-coverage development artifact, still unaccepted; do not promote the rejected fix. Any future experiment must justify a distinct repair from saved evidence before expenditure, retain full inputs and fixed references, and evaluate all27 decisions plus ordinary-control stability.
