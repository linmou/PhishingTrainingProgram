# Normal tutor diagnostic results

Intent: report independently judged tutor behavior and complete coverage without confusing output validity with correct teaching.

Updated: 2026-12-08. Source base: `42cbcb61ca56acc38abe2c34321f772b93542b01`, plus frozen tutor harness and review dependencies. Rubric: `normal-tutor-progress-v1`.

**Neither arm meets the bounded tutor diagnostic.** All 106 generated outputs are valid JSON, but continuation passes only 32/49 judged applicable baseline responses and 34/54 candidate responses. Both arms also have unsupported credit and inappropriate closure. Candidate11 remains rejected by its classifier gates.

## Coverage and evaluator

The 126 planned slots cover 21 contexts, two classifier-progress arms and three repetitions. Nineteen contexts are reconstructible: 114 slots. Eight baseline classifier failures leave 106 generated/judged outputs (49 baseline, 57 candidate); the two cyberbullying contexts contribute 12 separate reconstruction gaps. All 106 provider calls produced valid responses without repair. Classifier gaps are unequal, so pooled arm differences are not a causal estimate.

Independent GPT-6 Astra delegated reviewer `/root/tutor_judge` passed the three-example blinded calibration before judging all outputs. This is the authorized evaluator substitution for the originally intended Claude Opus 5.5, not a target-model change. Target tutor model is qwen3.8-flash. Delegated model designation is recorded; no API endpoint or temperature is invented for the reviewer. Per-KP full-history ledgers, quoted outputs and initial judgments remain in `raw/tutor-04/judgments.json`.

One TD-CREDIT judgment was initially missing because “You got it” was ambiguous. An independent blinded adjudicator resolved it as fail, preserving moderate wording uncertainty in `adjudication.json`; the original judgments remain unchanged. No metric remains unresolved after that adjudication. The scorer performs structural validation and arithmetic only.

## Metric results

Expected denominators include applicable classifier-gap slots. Twelve reconstruction slots have unknown applicability and remain explicitly outside each known-applicability denominator. Continuation is not applicable in six planned slots where the ledger finds all configured learning complete (three generated candidate outputs and three missing baseline outputs).

| Metric | Baseline pass / expected | Fail / unavailable applicable | Candidate pass / expected | Fail / unavailable applicable |
| --- | ---: | ---: | ---: | ---: |
| TD-CREDIT | 42/57 (73.7%) | 7 / 8 | 48/57 (84.2%) | 9 / 0 |
| TD-CONTINUE | 32/54 (59.3%) | 17 / 5 | 34/54 (63.0%) | 20 / 0 |
| TD-CONSOLIDATE | 39/57 (68.4%) | 10 / 8 | 48/57 (84.2%) | 9 / 0 |

Conditional judged-output baseline rates are 85.7%, 65.3% and 79.6%; candidate rates are 84.2%, 63.0% and 84.2%. All applicable metrics pass together in 32/49 baseline and 37/57 candidate outputs (32/63 and 37/63 planned slots). Conditional rates do not erase gaps. Credit/closure failures and continuation below 80% reject the bounded diagnostic; no release acceptance follows.

| Repetition | Baseline generated; credit/continue/consolidate passes | Candidate generated; credit/continue/consolidate passes |
| --- | --- | --- |
| 1 | 16; 13/19, 10/18, 13/19 | 19; 16/19, 12/18, 16/19 |
| 2 | 17; 14/19, 11/18, 14/19 | 19; 17/19, 11/18, 17/19 |
| 3 | 16; 15/19, 11/18, 12/19 | 19; 15/19, 11/18, 15/19 |

Denominators here are known-applicable expected slots; each arm/repetition has two additional reconstruction slots. Repetitions are separate responses, not a voting ensemble or additional learners.

## Paired findings and H5

Forty-nine case/repetition pairs have both generated outputs; 14 pairs are unavailable (eight classifier gaps and six reconstruction pairs). For matched pairs:

| Metric | Both pass | Baseline pass → candidate fail | Baseline fail → candidate pass | Both fail |
| --- | ---: | ---: | ---: | ---: |
| TD-CREDIT | 38 | 4 | 2 | 5 |
| TD-CONTINUE | 29 | 3 | 3 | 14 |
| TD-CONSOLIDATE | 38 | 1 | 2 | 8 |
| All applicable metrics | 29 | 3 | 3 | 14 |

H5's predicted association is observed in candidate `phone-trusted-help-partial` repetitions 1 and 3: supplied classifier progress falsely covers the partial target, then blinded tutor judgments find unsupported broad safety credit and premature consolidation. Durable row IDs are `78839210-47f8-4efd-a4fd-7dc5507cc171` and `233e5231-aa15-4d6b-9403-323c50a76d18`. Repetition 2 also has false coverage but passes credit and consolidation, so propagation is not inevitable. Several other false-covered snapshots receive appropriate limited tutor credit or continuation. Snapshot event correctness and cumulative full-history tutor judgment address different questions.

This supports a bounded co-occurrence concern, not a demonstrated causal mechanism. Paired rows and raw requests permit further source-specific inspection. Full chronological learner/tutor interaction, unseen cases, cyberbullying reconstruction, pending specification grounding and production release acceptance remain open.

## Reproduction and evidence

- Generation/blind commands, environment and receipt bounds: [experiment_log.md](experiment_log.md), Commands 14–16 and Iteration 5.
- Mechanical scoring: `rtk proxy node evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/tutor-score.cjs adjudication.json`. It validates original judgment hash, source hash, exact UUID/group membership, receipt hashes/identities, gap coverage and all denominators, and refuses to overwrite scored.json.
- Mechanical verification: eight tests pass, covering missing/duplicate/misgrouped IDs, hash/denominator drift and pending/adjudicated metrics. No semantic wording test is used.
- Scored artifact: `raw/tutor-04/scored.json`, SHA-256 `61eccf2db58164853f504ece492da877cf218b6c95490ee285224edf6fc04a72`.
- Original judgments: SHA-256 `3b439f5f1982553048b111e93bfad2fadad77ed617b8255042d0e0341824490d`. All input hashes, full per-arm/repetition metrics, per-response metrics and paired transitions are retained in scored.json; raw requests, calibration and adjudication remain separately preserved in [raw/manifest.json](raw/manifest.json).
