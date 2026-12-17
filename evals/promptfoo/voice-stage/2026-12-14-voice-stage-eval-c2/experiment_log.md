# Intent

Record the controlled comparison, execution, and evidence needed to assess voice-stage candidate 2 against unchanged decision drafts.

# Experiment: Voice-stage candidate 2 evaluation

## Metadata

- Log status: failed delivery; scientific evaluation completed and candidate rejected, artifacts uncommitted because Git staging is blocked
- Created: 2026-12-14T23:47:26Z
- Updated: 2026-12-15T00:07:21.352Z
- Author or agent: evaluation executor; experiment-log-writer agent `/root/experiment_log`
- Repository: PhishingTrainingProgram
- Initial source commit: `268b01e0ce443b9a7ee9453ae2954fa58da9f9f4`
- Candidate source commit: `67c30ccf484692d13ecfda717facc46663950e19`; the executor verified that the later HEAD adds only replacement holdout files.
- Branch: `feat/tutor-voice-stage`; clean at initial inspection, as reported by the executor.
- Working directory: `/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/tutor-voice-stage`
- Results address: `evals/promptfoo/voice-stage/2026-12-14-voice-stage-eval-c2/report.md`

## Research Questions

### RQ1: Does voice-stage candidate 2 make Peer and Adult responses distinguishable while preserving the decision draft's meaning and existing quality under the revised T05.1 requirement?

- Origin: Derived from [the candidate-1 experiment log](../2026-12-14-voice-stage-eval/experiment_log.md).
- Prior result motivating this question: Candidate 1 improved pair discrimination from 154/227 to 219/227, but meaning preservation was 534/576, including 105/114 Guard and 59/60 protective-instruction outputs; response length passed 521/576. Meaning, length, and existing-metric non-regression failures rejected the candidate. These are historical results, not candidate-2 evidence.
- Answer criterion: Complete the paired evaluation under [plan Revision 2](../plan.md), the revised tutor behavior specification T05/T05.1/G03 and voice decisions 1–9, and the response contract's Voice stage section. Preserve exact fractions and error counts for development, ecological, exposed v1 regression, and eligible v2 holdout partitions; tutoring/Guard; protective instruction; and Peer/Adult. Acceptance requires every declared gate, calibrated measurement, and independent candidate-integrity review.

## Hypotheses

### H1 (addresses RQ1): Candidate 2 meets every declared gate while improving voice distinction over the unchanged decision baseline.

- Expected observation: Voice-pair discrimination reaches at least 80% overall and in each required partition; meaning preservation reaches at least 95% overall and 100% for Guard and protective-instruction outputs; existing metrics do not regress on matched cases; learner dignity, response length, and voice-output validity reach 100%; complete manifest coverage and zero unresolved errors remain.
- Rejection observation: Any declared acceptance gate fails. Missing execution, unresolved calibration, or incomplete integrity evidence cannot establish acceptance; report the relevant limitation rather than infer a result.
- Status: preregistered

## Experiment Design

- Independent factor changed: Baseline returns the stage-1 decision draft. Candidate 2 applies the production voice call to that same draft, with `same_age_peer`, variation guidance, `TUTOR_VOICE_SETTINGS` temperature 0.8, and the last two tutor/AI replies from case history, oldest first, with speaker prefixes removed. Record and verify history parsing on several cases.
- Factors held constant: Target `qwen3.8-flash`; judge `deepseek-v4.1-flash`, temperature 0 and thinking disabled; stage-1 request builders/settings and decision path if the required `b85289d6` to `67c30ccf` comparison proves equivalence; case inputs, role configuration, three repetitions, and paired draft identity; run-1 calibrated `voice_pair_discrimination` and existing v1 rubrics. Every case runs as Peer and Adult for repetitions 1–3.
- Data or inputs: Run-1 development and ecological partitions and `tutor-v1-sealed`, now an exposed regression partition. Verify run-1 baseline drafts against their manifests before reuse. The new eligible holdout is `evals/promptfoo/holdouts/tutor-v2-voice-sealed/cases.json` (24 cases), with independent provenance. Package it through production builders. Generate fresh baseline drafts only for that holdout if stage 1 is unchanged; otherwise regenerate all baselines. Exact artifact hashes will be supplied by preparation.
- Evaluation method: Version only the praise/reordering criterion as `rubrics.v2.json`: shortened or merged acknowledgment may pass when credited meaning is retained; added praise still fails; sentence reordering is permitted. Recalibrate on the original `calibration.json`, retain all labels, report each item and any old-rule-dependent label, and keep MP-19/MP-21 pending human review. Apply run-1 applicability, metrics, thresholds, and gates. Preserve all baseline-pass to candidate-fail assertions with both texts, all meaning failures, joined voice/meaning and Guard/dignity outcomes, and latency median/p95. Add ungated first-word/first-two-word distributions, starts-with-You share, and Peer casual-marker share, compared with run-1 candidate and baseline drafts.
- Stopping rule: Evaluate this one fixed candidate. Keep eligible holdout outputs sealed until development, ecological, and exposed-v1 regression results are scored and the candidate hash is frozen. Complete the holdout comparison even if earlier behavioral gates fail, subject to resolved execution prerequisites. Report the final gate verdict from all required evidence.
- Known confounders: Existing calibration MP-19/MP-21 ambiguity remains pending human review; revised T05.1 may invalidate an old calibration label, which must be reported rather than silently relabeled. LLM judgment variability can produce apparent score regressions without a substantive output change. Exposed v1 cases provide regression evidence but no eligible unseen validation. Reused stage-1 drafts depend on verified code equivalence and preserved raw hashes. Source-code, rubric, and request parity are preparation checks, not assumed outcomes.
- Environment: CPU orchestration and remote model calls; production builders/settings extracted from the TypeScript source. Exact runtime version, API configuration reference, timeout/retry settings, and concurrency are Unknown until the executor supplies the verified harness configuration.

## Execution Commands

### Command 1: Recalibrate the v2 rubric

- Status: Executed.
- Timestamp: Approximate start `2026-12-14T23:49:59Z`, completion artifact `2026-12-14T23:50:05.167Z`, as reported by the executor. The exact command start time was not supplied.
- Working directory: `/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/tutor-voice-stage`.
- Environment: `tutor-system/.env` through `evals/promptfoo/v1/runner.js`; judge `deepseek-v4.1-flash`, temperature 0, `max_tokens` 2000, thinking disabled, two transport attempts, 90000 ms timeout; 12 workers.
- Exit status: 0, reported by the executor.
- Output or log: [calibration-rubrics.v2.json](calibration-rubrics.v2.json), [raw-manifest-rubrics.v2.json](raw-manifest-rubrics.v2.json), and the per-item `raw/calls/calibration-rubrics.v2-*.json` evidence.

```bash
rtk proxy node evals/promptfoo/voice-stage/2026-12-14-voice-stage-eval-c2/calibrate.cjs --num-workers 12
```

### Commands 2–10: Complete the paired comparison

- Status: Planned; supplied by the executor after calibration.
- Timestamp: Not executed in this entry.
- Working directory: `/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/tutor-voice-stage`.
- Environment: Existing v1 runner and `tutor-system/.env`; target `qwen3.8-flash`, judge `deepseek-v4.1-flash`, production-extracted settings, 12 workers for API phases. Exact frozen settings will be linked when preparation completes.
- Exit status: Not executed in this entry.
- Output or log: Not executed in this entry.
- Order and purpose: Commands 2–4 voice and score the verified reused development/ecological/regression drafts and summarize those results. Command 5 packages and unseals the eligible holdout after that boundary and candidate freeze. Commands 6–8 generate fresh holdout baseline drafts, voice them, and score both arms. Commands 9–10 aggregate and verify complete evidence.

```bash
rtk proxy node evals/promptfoo/voice-stage/2026-12-14-voice-stage-eval-c2/run.cjs candidate --num-workers 12
rtk proxy node evals/promptfoo/voice-stage/2026-12-14-voice-stage-eval-c2/run.cjs score --num-workers 12
rtk proxy node evals/promptfoo/voice-stage/2026-12-14-voice-stage-eval-c2/summarize.cjs
rtk proxy node evals/promptfoo/voice-stage/2026-12-14-voice-stage-eval-c2/prepare-holdout.cjs
rtk proxy node evals/promptfoo/voice-stage/2026-12-14-voice-stage-eval-c2/run.cjs baseline --holdout --num-workers 12
rtk proxy node evals/promptfoo/voice-stage/2026-12-14-voice-stage-eval-c2/run.cjs candidate --holdout --num-workers 12
rtk proxy node evals/promptfoo/voice-stage/2026-12-14-voice-stage-eval-c2/run.cjs score --holdout --num-workers 12
rtk proxy node evals/promptfoo/voice-stage/2026-12-14-voice-stage-eval-c2/summarize.cjs --all
rtk proxy node evals/promptfoo/voice-stage/2026-12-14-voice-stage-eval-c2/verify-evidence.cjs
```

### Command 11: Execute first-phase candidate generation

- Status: Executed, matching planned Command 2.
- Timestamp: `2026-12-14T23:51:02.708Z`–`2026-12-14T23:52:04.179Z`, from the persisted execution record.
- Working directory: `/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/tutor-voice-stage`.
- Environment: `tutor-system/.env` through `evals/promptfoo/v1/runner.js`; [freeze.json](freeze.json) and [baseline-parity.json](baseline-parity.json) pin target/judge and extracted voice settings. Voice target `qwen3.8-flash`, temperature 0.8, `max_tokens` 600, thinking disabled; 12 workers.
- Exit status: 0.
- Output or log: [execution record](raw/executions/development-ecological-candidate-1797292324179.json), `raw/outputs/*-candidate.json`, and [raw-manifest-development-ecological-candidate.json](raw-manifest-development-ecological-candidate.json).

```bash
rtk proxy node evals/promptfoo/voice-stage/2026-12-14-voice-stage-eval-c2/run.cjs candidate --num-workers 12
```

### Commands 12–13: Score and summarize the first-phase outputs

- Status: Executed, matching planned Commands 3–4.
- Command 12 timestamp: `2026-12-14T23:52:30.022Z`–`2026-12-14T23:57:33.457Z`, from [the persisted scoring execution](raw/executions/development-ecological-score-1797292653457.json).
- Command 13 timestamp: Summary artifact `2026-12-14T23:58:00.154Z`; exact process start time was not supplied and is not inferred from the artifact.
- Working directory: `/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/tutor-voice-stage`.
- Environment: Command 12 uses `tutor-system/.env` through the existing v1 runner and the frozen judge configuration; 12 workers. Command 13 aggregates preserved outputs and scores locally.
- Exit status: 0 for both, reported by the executor; Command 12 also records exit 0 in its execution artifact.
- Output or log: [summary-development-ecological.json](summary-development-ecological.json), its linked failure records, and [raw-manifest-development-ecological-summary.json](raw-manifest-development-ecological-summary.json).

```bash
rtk proxy node evals/promptfoo/voice-stage/2026-12-14-voice-stage-eval-c2/run.cjs score --num-workers 12
rtk proxy node evals/promptfoo/voice-stage/2026-12-14-voice-stage-eval-c2/summarize.cjs
```

### Commands 14–15: Generate eligible holdout baseline and candidate outputs

- Status: Executed, matching planned Commands 6–7.
- Command 14 timestamp: `2026-12-14T23:59:24.391Z`–`2026-12-14T23:59:55.584Z`, from [the baseline execution record](raw/executions/holdout-baseline-1797292795584.json).
- Command 15 timestamp: `2026-12-15T00:00:05.539Z`–`2026-12-15T00:00:24.858Z`, from [the candidate execution record](raw/executions/holdout-candidate-1797292824858.json).
- Working directory: `/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/tutor-voice-stage`.
- Environment: `tutor-system/.env` through the existing v1 runner; frozen production settings, `qwen3.8-flash`, 12 workers. Baseline temperature 0.3; voice temperature 0.8.
- Exit status: 0 for both.
- Output or log: Execution records above, `raw/outputs/holdout--*-baseline.json`, `raw/outputs/holdout--*-candidate.json`, and [raw-manifest-holdout-candidate.json](raw-manifest-holdout-candidate.json).

```bash
rtk proxy node evals/promptfoo/voice-stage/2026-12-14-voice-stage-eval-c2/run.cjs baseline --holdout --num-workers 12
rtk proxy node evals/promptfoo/voice-stage/2026-12-14-voice-stage-eval-c2/run.cjs candidate --holdout --num-workers 12
```

### Commands 16–20: Score the eligible holdout, aggregate, verify, and report

- Status: Executed. Commands 16–17 match planned Commands 8–9; Command 19 matches planned Command 10.
- Command 16 timestamp: `2026-12-15T00:01:02.935Z`–`2026-12-15T00:04:05.247Z`, from [the holdout scoring execution](raw/executions/holdout-score-1797293045247.json).
- Command 17 timestamp: Summary artifact `2026-12-15T00:04:35.202Z`; exact process start time not supplied.
- Command 19 timestamp: Verification artifact `2026-12-15T00:04:49.280Z`; exact process start time not supplied. Exact process timestamps for Commands 18 and 20 are also not supplied; their observed artifacts exist.
- Working directory: `/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/tutor-voice-stage`.
- Environment: Command 16 uses the existing v1 runner, `tutor-system/.env`, and frozen judge settings with 12 workers; other commands analyze the preserved local evidence.
- Exit status: 0 for each, reported by the executor; Command 16 also records exit 0 in its execution artifact.
- Output or log: [summary-all.json](summary-all.json), [diagnostics.json](diagnostics.json), [evidence-verification.json](evidence-verification.json), [report.md](report.md), [metric-table.md](metric-table.md), [failure-review.md](failure-review.md), and [pair-regression-review.md](pair-regression-review.md).

```bash
rtk proxy node evals/promptfoo/voice-stage/2026-12-14-voice-stage-eval-c2/run.cjs score --holdout --num-workers 12
rtk proxy node evals/promptfoo/voice-stage/2026-12-14-voice-stage-eval-c2/summarize.cjs --all
rtk proxy node evals/promptfoo/voice-stage/2026-12-14-voice-stage-eval-c2/diagnostics.cjs
rtk proxy node evals/promptfoo/voice-stage/2026-12-14-voice-stage-eval-c2/verify-evidence.cjs
rtk proxy node evals/promptfoo/voice-stage/2026-12-14-voice-stage-eval-c2/report.cjs
```

### Command 21: Attempt to stage the completed experiment

- Status: Executed.
- Timestamp: Approximately `2026-12-15T00:07Z`, as reported by the executor; exact process start/end timestamps were not supplied.
- Working directory: `/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/tutor-voice-stage`.
- Environment: Existing Git worktree; shared Git metadata is outside the writable workspace.
- Exit status: 128.
- Output or log: Executor's retained tool result reports `fatal: Unable to create '/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram/.git/worktrees/tutor-voice-stage/index.lock': Operation not permitted`. The error is preserved here; no separate console artifact was supplied.

```bash
rtk git add evals/promptfoo/voice-stage/plan.md evals/promptfoo/voice-stage/rubrics.v2.json evals/promptfoo/voice-stage/2026-12-14-voice-stage-eval-c2
```

## Results

### Result 1: V2 calibration matches every scored label

- Informs: RQ1 and H1 as a measurement prerequisite.
- Run status: Completed calibration; target comparison pending.
- Input: Original [calibration.json](../calibration.json), SHA-256 `5035c93f9e37cd2be6ba14cd7bbfb9320293634492c4e668df4d67b675a0471b`; all labels retained.
- Configuration: [rubrics.v2.json](../rubrics.v2.json), SHA-256 `2245c64ae61307460529b57464c343719c2ece582c494c66a22258678edc14bc`; only the meaning-preservation praise/reordering clause changed; voice-pair discrimination remains byte-identical, as reported by the executor. Judge settings are recorded in Command 1.
- Output: [Per-item expected and observed labels with reasons](calibration-rubrics.v2.json).
- Metric and value: 32/32 scored matches: 12/12 voice-pair items and 20/20 meaning items; 37 total items; zero errors. VPD-T1/T2/T3 are diagnostic ties and produce B/A/A. MP-19 retains expected true and judged true; MP-21 retains expected false and judged false. Both remain pending human review and outside the scored denominator.
- Observation: Every eligible fixed calibration label matched. MP-12 remains an added-praise negative. The executor found no shortened-acknowledgment calibration item and no existing label dependent on the old praise-removal rule.
- Interpretation: The fixed calibration prerequisite passes. This does not establish target quality or directly validate the newly permitted acknowledgment-shortening boundary, which lacks a dedicated calibration item.
- Evidence path and qualitative pairs: [calibration-rubrics.v2.json](calibration-rubrics.v2.json) links each complete judge request/output; `raw/calls/calibration-rubrics.v2-MP-12.json` retains the added-praise pair and failure judgment.
- Raw evidence location: `/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/tutor-voice-stage/evals/promptfoo/voice-stage/2026-12-14-voice-stage-eval-c2/raw`.
- Raw evidence manifest: [raw-manifest-rubrics.v2.json](raw-manifest-rubrics.v2.json), 37 files, 178828 bytes, aggregate SHA-256 `bb654d7431cbaf006d5e49d5a1cedf6d6ed8acde31e19c2107e444c889ec8b69`. Run ID `2026-12-14-voice-stage-eval-c2`; generation command is Command 1.

### Result 2: Verified baseline reuse and completed first-phase candidate outputs

- Informs: RQ1 and H1 as execution and pairing prerequisites.
- Run status: Candidate generation completed; scoring in progress.
- Input: 96 cases: 61 development, 11 ecological, and 24 exposed v1 regression cases; two roles and three repetitions; 576 reused baseline drafts.
- Configuration: [freeze.json](freeze.json), frozen `2026-12-14T23:50:37.256Z`; candidate SHA-256 `a1c4c630d8a6e9b0d5e47b93b6f256f04b767096c4558648e6424aabf753883b`, service-extraction SHA-256 `68a2231dc82e04c1a5fc04ed55c5133e2165b0ddc75bc9f947217b1abeb92196`. The freeze timestamp is artifact provenance, not an inferred preparation-command start time.
- Output: 576/576 candidate outputs with zero generation errors, as reported by the executor. Baseline reuse makes no new stage-1 target requests.
- Metric and value: Generation coverage 576/576; generation errors 0. Behavioral metrics are not yet measured in this entry.
- Observation: [baseline-parity.json](baseline-parity.json) preserves the full `aiService.ts` diff and proves byte identity after inverting its three voice-only edits. Normalized service and baseline SHA-256 both equal `188e5e2f20d0b4346b52daea0984dadeececc55a58d92a5e2e9164bd864eec36`; stage-1 prompt dependencies are byte-identical. [baseline-reuse.json](baseline-reuse.json), timestamped `2026-12-14T23:50:37.243Z`, verifies original files against run-1 `raw/inventory-final.json`, manifest SHA-256 `ad7c68c6050391b118aa2ec4bdb55bf5a81e2cacf52bdfc9de7b70da2b45cc97`. Baseline scores and pair judgments are reused with their original judge evidence because drafts, rubric files, judge settings, and allowed-input packaging are identical; regression pairs retain the legacy holdout seed label.
- History parsing and request evidence: [recent-replies-verification.json](recent-replies-verification.json) records six real cases covering nested product speaker labels, inline legacy labels, single tutor turns, two tutor turns, ecological fixtures, and v1 regression. Parsing splits speaker boundaries, strips nested `Tutor (name)` prefixes, keeps nonempty assistant content, and selects the final two turns oldest first. For `guard_dodge_known_guard`, it extracts the prior correction and “Stop using the alert link; open the real app.” in that order. [render-check.json](render-check.json) reports production-service request equality and invariance under grader-metadata mutation; voice payload keys are draft, guard mode, instruction, and recent tutor replies.
- Interpretation: Source parity and manifest verification justify reused paired baselines. Complete candidate generation permits scoring but does not establish H1.
- Evidence path and qualitative pairs: [baseline-reuse.json](baseline-reuse.json) identifies every reused draft and original call; paired `raw/outputs/*-baseline.json` and `raw/outputs/*-candidate.json` retain all output text. History examples and rendered request evidence are linked above.
- Raw evidence: [raw-manifest-development-ecological-candidate.json](raw-manifest-development-ecological-candidate.json) records 6897 files, 53097777 bytes, aggregate SHA-256 `e36eee439967679f9dd770010b5b319b72807e3b6bbc36b6396f443889261afb`, at `/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/tutor-voice-stage/evals/promptfoo/voice-stage/2026-12-14-voice-stage-eval-c2/raw`. Run ID `2026-12-14-voice-stage-eval-c2`; generation commands are Commands 1 and 11, plus preparation that copied verified run-1 evidence.

### Result 3: First-phase measured gates fail under the plain-content history boundary

- Informs: RQ1 and H1.
- Run status: First-phase scoring and aggregation completed; eligible holdout and input-boundary resolution pending.
- Input: Same 96 frozen cases and 576 generations per arm as Result 2; 1152 total preserved baseline/candidate outputs.
- Configuration: Candidate 2 and v2 rubric hashes remain as frozen in Result 2. Recent tutor history is parsed to plain content, including removal of nested `Tutor (name)` prefixes.
- Output and evidence: [summary-development-ecological.json](summary-development-ecological.json), [54 newly failing single-output checks](regressions-development-ecological.json), [103 meaning failures](meaning-failures-development-ecological.json), and [pair-regressions-development-ecological.json](pair-regressions-development-ecological.json). These artifacts retain draft/voiced text and per-judgment evidence.
- Metric and value: Voice discrimination improves from 154/227 baseline to 222/227 candidate. Candidate meaning preservation is 473/576 overall, 92/114 for expected Guard, and 55/60 for protective instruction. Zero unresolved execution/evaluation errors; 73 failed gate rows. Candidate voice-call latency median 1106 ms and p95 1670 ms. Full per-partition fractions and other metric results remain in the summary.
- Observation: Voice recognition improves, while measured meaning preservation falls below its overall and safety-partition gates. The independent auditor reported probable v2 meaning-judge defects for two merged acknowledgments that preserve credited content; original scores remain unchanged. The audit's detailed output-review update was pending when this log entry was written.
- Interpretation: Reject H1 for this measured plain-content configuration. Exact raw product-context parity is not established: the ecological adapter retains nested speaker prefixes in assistant `message.content`, which production passes unchanged to the voice builder, while this harness strips them in accordance with the user's requested no-speaker-prefix input. Builder/settings extraction and stage-1 parity are exact; the recent-history input boundary is distinct. This limitation must accompany the result and any subsequent holdout run.
- Evidence path and qualitative pairs: The linked regression and meaning-failure files retain every affected draft/voiced pair, generation ID, and judgment. The independent audit will identify the two suspected judge defects precisely; they are not treated as corrected labels in this entry.
- Raw evidence: [raw-manifest-development-ecological-summary.json](raw-manifest-development-ecological-summary.json), 12030 files, 90713438 bytes, aggregate SHA-256 `7d139b65e0547d1f68ff4ad075271405558f230b41cb7d50628cca4e80cb9727`, at the same run-local `raw/` path. Run ID `2026-12-14-voice-stage-eval-c2`; generation commands are Commands 1, 11, and 12, plus preparation/reuse; Command 13 aggregates them.

### Result 4: Eligible holdout target outputs complete; diversity diagnostic produced

- Informs: RQ1 and H1.
- Run status: Holdout target generation completed; scoring in progress. Diversity diagnostic completed.
- Input: 24 independent `tutor-v2-voice-sealed` cases, comprising 18 expected tutoring and 6 expected Guard cases; two roles and three repetitions, 144 generations per arm.
- Configuration: [holdout-freeze.json](holdout-freeze.json), timestamped `2026-12-14T23:59:12.757Z`; unchanged candidate SHA-256 `a1c4c630d8a6e9b0d5e47b93b6f256f04b767096c4558648e6424aabf753883b`; [input-boundary.json](input-boundary.json) scopes recent history to the explicitly requested plain reply content.
- Output: 144/144 fresh baseline drafts and 144/144 paired candidate outputs, zero generation errors, as reported by the executor. [diversity.json](diversity.json) retains first-word and first-two-word distributions, starts-with-You shares, and casual-marker shares by role and partition.
- Metric and value: Generation coverage 144/144 in each arm; errors 0. On the same 231 expected-tutoring Peer outputs from run-1 cases, at least one listed casual marker occurs in baseline 12/231, candidate 1 13/231, and candidate 2 171/231. Starts-with-You is respectively 0/231, 4/231, and 8/231 for Peer; 0/231, 27/231, and 19/231 for Adult. These are lexical diagnostics with no acceptance gate.
- Observation: The holdout boundary occurs after first-phase scoring: [holdout-unseal.json](holdout-unseal.json) records `2026-12-14T23:59:12.748Z`, prior-summary SHA-256 `1c007c7424540b4ef580758e59667f5be05f1fce56cef983e3195d5fb03aa158`, 73 existing failed gate rows, and the unchanged candidate hash. Only v2 is eligible unseen holdout; v1 remains exposed regression.
- Interpretation: The complete fresh holdout generations enable independent validation of this fixed candidate under the recorded plain-content boundary. Casual-marker frequency shows a stylistic change without establishing meaning preservation or behavioral acceptance.
- Evidence path and qualitative pairs: Every eligible holdout draft/voiced pair is retained in `raw/outputs/holdout--*`; generation evidence is linked from Commands 14–15. Diagnostic matching uses lowercase Unicode words with internal apostrophes and case-insensitive whole-word/phrase markers from the prompt; it does not replace semantic judgments.
- Raw evidence: [raw-manifest-holdout-candidate.json](raw-manifest-holdout-candidate.json), 12611 files, 96077323 bytes, aggregate SHA-256 `cc881092b2215682fa6d680abd86874e41d9655a331d161d751a388daed908aa`, at the existing run-local `raw/` path. Run ID `2026-12-14-voice-stage-eval-c2`; generation commands include Commands 1, 11–12, and 14–15, plus verified reuse/preparation.

### Result 5: Complete plain-content evaluation rejects candidate 2

- Informs: RQ1 and H1.
- Run status: All target generation, scoring, aggregation, diagnostic analysis, and structural verification completed; final audit update and commit delivery pending in this entry.
- Input: 120 cases across 61 development, 11 ecological, 24 exposed v1 regression, and 24 eligible v2 holdout cases; two roles and repetitions 1–3; 720 paired draft/voiced generations and 1440 total arm outputs.
- Configuration: Fixed candidate `67c30ccf484692d13ecfda717facc46663950e19`, SHA-256 `a1c4c630d8a6e9b0d5e47b93b6f256f04b767096c4558648e6424aabf753883b`; calibrated meaning-preservation v2; original pair and content rubrics; the plain-content input boundary documented above.
- Output and evidence: [report.md](report.md) states the conclusion first; [metric-table.md](metric-table.md) preserves all required partition fractions and gates; [failure-review.md](failure-review.md) preserves every newly failing single-output check and all meaning failures with both texts; [pair-regression-review.md](pair-regression-review.md) records newly failing voice pairs. Machine-readable records include [summary-all.json](summary-all.json), [regressions-all.json](regressions-all.json), [meaning-failures-all.json](meaning-failures-all.json), and [pair-regressions-all.json](pair-regressions-all.json).
- Metric and value: Candidate voice discrimination 275/281 versus baseline 194/281. Candidate meaning preservation 588/720; expected Guard 121/150; protective instruction 78/84. Eligible holdout voice discrimination 53/54 and meaning preservation 115/144. There are 86 failed metric/partition gate rows, 64 newly failing single-output checks across 50 outputs, three newly failing voice pairs, and 132 meaning failures. Unresolved execution/scoring errors: 0.
- Joint outcomes and latency: Voice discrimination with both members meaning-preserved passes 184/281; voice-only 91/281; both meanings-only 5/281; neither 1/281. Guard tone plus learner dignity jointly passes 150/150. Voice latency median 1129.5 ms and p95 1937 ms.
- Observation: Voice distinction is strong, but meaning preservation misses overall and safety-partition gates, including on eligible holdouts. Other failed gates remain visible in the metric table. Guard tone and dignity alone do not establish preservation of the decided action or credited meaning.
- Interpretation: Reject H1 and candidate 2 under the requested plain-content benchmark. Multiple changed factors relative to candidate 1—prompt wording, voice temperature, recent-reply context, revised meaning criterion, and holdout composition—prevent attribution of score differences to a single cause. Suspected judge-boundary defects remain retained judgments, not silent score corrections. Results do not establish parity to every raw labeled product adapter input or production release behavior.
- Structural verification: [evidence-verification.json](evidence-verification.json) passes all 720 paired initial-request checks, 28 frozen source hashes, holdout sequence, and 11427 saved model-call records: 9984 judge and 1443 target records. These counts include historical reused calls; they are not claims of that many fresh requests in candidate 2. Verification errors: 0. Request parity is scoped to the explicitly reconstructed plain-content inputs.
- Raw evidence: [provenance-final.json](provenance-final.json), recorded `2026-12-15T00:05:41.588Z`, contains 15038 files, 115402143 bytes, aggregate SHA-256 `c3fac85ac0ab1f6174ddecc7e091b2f53dec753f379558f62588dc271c6ac598`, at `/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/tutor-voice-stage/evals/promptfoo/voice-stage/2026-12-14-voice-stage-eval-c2/raw`. Run ID `2026-12-14-voice-stage-eval-c2`; generation commands include Commands 1, 11–12, 14–16, and the recorded preparation/reuse. The provenance artifact timestamp is observed; the final provenance command exit status was pending the executor's confirmation when this entry was written.

## Iterations

### Iteration 1: 2026-12-14T23:50:05.167Z

- Hypothesis: H1.
- Source commit: Checkout `268b01e0ce443b9a7ee9453ae2954fa58da9f9f4`, candidate source `67c30ccf`.
- Files or configs changed: New run-local copied harness and calibration artifacts; `evals/promptfoo/voice-stage/rubrics.v2.json` changes only the praise/reordering criterion. The production candidate remains fixed.
- Commands: Command 1.
- Results: Result 1.
- Decision: inconclusive on H1. Calibration passes 32/32 scored examples, but candidate-2 target results do not yet exist in this entry.
- Revision note: Retain pending MP-19/MP-21 and every calibration label. Setup failures below are being repaired before target execution.

### Iteration 2: 2026-12-14T23:52:04.179Z

- Hypothesis: H1.
- Source commit: Checkout `268b01e0ce443b9a7ee9453ae2954fa58da9f9f4`, candidate `67c30ccf484692d13ecfda717facc46663950e19`.
- Files or configs changed: Run-local preparation/production harness, frozen manifests, baseline reuse evidence, history verification, and candidate outputs. The production candidate and rubric semantics remain fixed after calibration.
- Commands: Command 11; preparation and local-check observations below retain their unavailable exact timestamps explicitly.
- Results: Result 2.
- Decision: inconclusive. Candidate generation and baseline pairing are complete, but scoring has not completed in this entry.
- Revision note: None.

### Iteration 3: 2026-12-14T23:58:00.154Z

- Hypothesis: H1.
- Source commit: Checkout `268b01e0ce443b9a7ee9453ae2954fa58da9f9f4`, candidate `67c30ccf484692d13ecfda717facc46663950e19`.
- Files or configs changed: First-phase score/summary/failure artifacts and reporting support. Target candidate and rubric remain fixed.
- Commands: Commands 12–13.
- Results: Result 3.
- Decision: reject H1 for the executed plain-content configuration because meaning-preservation and other measured gates fail. The input-boundary discrepancy limits claims about exact raw production-context behavior; it does not erase observed results.
- Revision note: Await the user's response to the executor's input-boundary question before dependent work. Preserve original scores and the two reported judge-boundary concerns.

### Iteration 4: 2026-12-15T00:00:24.858Z

- Hypothesis: H1.
- Source commit: Checkout `268b01e0ce443b9a7ee9453ae2954fa58da9f9f4`, candidate `67c30ccf484692d13ecfda717facc46663950e19`.
- Files or configs changed: Holdout package/freeze/unseal records, fresh holdout outputs, explicit input-boundary record, and diversity diagnostic. No candidate or rubric change.
- Commands: Commands 14–15; holdout preparation and diagnostic command observations below retain unknown process timestamps.
- Results: Result 4.
- Decision: inconclusive for holdout performance; generation is complete but scores are pending. The first-phase rejection in Iteration 3 remains in effect.
- Revision note: The executor proceeds under the user's explicit no-speaker-prefix instruction after an optional clarification received no answer; this is an interpretation of the supplied scope, not new user approval or a claim of raw product-input parity.

### Iteration 5: 2026-12-15T00:04:35.202Z

- Hypothesis: H1.
- Source commit: Checkout `268b01e0ce443b9a7ee9453ae2954fa58da9f9f4`, candidate `67c30ccf484692d13ecfda717facc46663950e19`.
- Files or configs changed: Final holdout score artifacts, complete summaries, diagnostics, evidence verification, report and companion review documents; candidate and scoring criteria unchanged.
- Commands: Commands 16–20.
- Results: Result 5.
- Decision: reject. Full-scope plain-content evaluation confirms failed meaning and other frozen gates despite improved voice recognition.
- Revision note: Final audit update and Git commit attempt remain delivery work, separate from the observed behavioral rejection. No iteration commit is claimed in this entry.

## Corrections And Deviations

- 2026-12-15T00:07:17Z: Command 21 failed to stage the completed work because the shared Git metadata rejected `index.lock` creation. No `git commit` command was called after the failed staging attempt; verified iteration commits are empty. The scientific evaluation and independent audit are complete, but auto-exp delivery status is `error` because its commit requirement cannot be fulfilled in this sandbox. Artifacts remain uncommitted as anticipated by the user. Resumption owner: the evaluation executor or repository owner in a context permitted to write the shared Git metadata. Next action: review the experiment/plan/rubric diff, rerun the exact staging command above, then commit the preserved evidence and record the resulting commit ID in a later provenance entry. No model rerun is implied by this delivery blocker.
- 2026-12-15T00:07:17Z: The executor confirms final provenance generation completed: 15038 raw files, 115402143 bytes, aggregate SHA-256 `c3fac85ac0ab1f6174ddecc7e091b2f53dec753f379558f62588dc271c6ac598`, plus 33 dependency hashes. The ignored local `baseline-reuse.json` bulk manifest is accounted separately by [baseline-reuse-summary.json](baseline-reuse-summary.json). The parent plan received a results-only link after verification; the frozen plan SHA-256 `b6c4742d460fd5633eab5de6a5357397deaa9175bf0fc6453073175a09a95118` was verified against `67c30ccf:evals/promptfoo/voice-stage/plan.md` before that append. Reproduction uses that pinned plan. No scientific input was changed by the documentation update.
- 2026-12-15T00:06:03Z: Canonical results address advances from the first-phase summary to the existing [report.md](report.md). First-phase records remain preserved. The executor reviewed the nearby plan Revision 2 and report before a prospective commit; it plans a documentation-only parent-plan result link after frozen-source verification. The original evaluated plan remains immutable at candidate commit `67c30ccf`; no post-run documentation edit is interpreted as changing the evaluation's frozen inputs.
- 2026-12-15T00:01:27Z: The executor reports no reply to the optional input-boundary question after a reasonable interval and retains the user's explicit instruction to supply reply content without speaker prefixes. [input-boundary.json](input-boundary.json) records the resulting limit: exact production builder/settings, plain-content benchmark inputs, and no claim of raw labeled product-history parity or release verification. The earlier waiting state is superseded by this recorded interpretation.
- 2026-12-14T23:58:58Z: Result 2's request-parity evidence checks the production service against the harness-adapted message list. It does not establish equality with the ecological adapter's raw assistant content, which retains nested speaker prefixes. The executor identified this distinction and requested a user decision around `23:57:50Z`: retain the requested plain reply content or rerun with exact nested product content. No response is recorded in this entry. Canonical results address advances from the candidate raw manifest to the first-phase summary; prior addresses remain linked.
- 2026-12-14T23:53:03Z: Persisted candidate execution timestamps are `23:51:02.708Z`–`23:52:04.179Z`, superseding the executor's approximate `23:51:04Z`–`23:52:03Z` description. The successful preparation manifests were written at `23:50:37Z`; earlier setup failures necessarily precede that result. No exact failed-process timestamps are inferred. Canonical results address advances from calibration output to the cumulative candidate raw manifest; the calibration record remains linked.
- 2026-12-14T23:47:26Z: The supplied candidate commit is `67c30ccf`; actual checkout HEAD is `268b01e0ce443b9a7ee9453ae2954fa58da9f9f4`. The executor's diff inspection reports only replacement holdout additions after the candidate commit. Pin the candidate source separately from the checkout provenance.

## Analysis Notes

- 2026-12-15T00:07:21.352Z: The executor verified branch `feat/tutor-voice-stage`, saved [response.json](response.json) with contract status `error` for the commit failure and an empty commit list, and validated its response schema and listed artifact existence. The report includes the delivery failure and post-run plan-link/frozen-hash distinction. This supplied clock value is an update timestamp; the exact Git staging timestamp remains unrecorded. A final compact artifact-hash index is planned as delivery packaging after this log update; no additional model calls are planned.
- 2026-12-15T00:07:17Z: Independent [integrity-audit.json](integrity-audit.json) v3 is complete and clear for the declared prefix-free evaluation, with the documented product-input limitation. The auditor independently checked all 720 paired generations, recounted all four partitions and overall metrics from raw records, and rejoined 184/281 joint passes; zero structural or summary mismatches were found. The holdout summary hash and chronological unseal boundary also matched. Human review remains open for MP-19/MP-21 and documented semantic-judge concerns; original scores are retained. No further audit execution is pending for this benchmark.
- 2026-12-15T00:07:17Z: The executor reports four generated report documents passed local-link checks with no missing links, `rtk git diff --check` passed, and the diff for production source, run-1 artifacts, v1 rubric, and calibration input was empty. Final delivery failure is solely the observed Git staging permission error; behavioral acceptance remains rejected with the input-boundary and judge limitations in the report.
- 2026-12-15T00:01:27Z: The executor reports `rtk proxy node evals/promptfoo/voice-stage/2026-12-14-voice-stage-eval-c2/prepare-holdout.cjs` exited 0 and produced the unseal/freeze artifacts in Result 4. Its exact process timestamp was not supplied; artifact timestamps are recorded separately. Holdout scoring uses planned Command 8 and is still running in this entry.
- 2026-12-15T00:01:27Z: The executor reports `rtk proxy node evals/promptfoo/voice-stage/2026-12-14-voice-stage-eval-c2/diversity.cjs` first exited 1 with `ENOENT` because candidate outputs were incomplete, producing no diagnostic artifact. Repeating the same command after target completion exited 0 and produced [diversity.json](diversity.json). Exact process timestamps and console logs were not supplied; both attempts remain recorded here without inferred timing.
- 2026-12-15T00:01:27Z: Bulk [baseline-reuse.json](baseline-reuse.json) remains local and ignored; [baseline-reuse-summary.json](baseline-reuse-summary.json) pins its 5708 verified file entries, 1631832 bytes, and SHA-256 `2d5c9688cbe9504b2ecb33b6c1b1cff4e0bff907e0d0ec845113690f04fe38bf`. No commit attempt has yet been reported for this run.
- 2026-12-14T23:53:03Z: The executor reports `rtk proxy node evals/promptfoo/voice-stage/2026-12-14-voice-stage-eval-c2/prepare-c2.cjs` completed with exit 0 and the preparation results in Result 2. It reports `rtk proxy node evals/promptfoo/voice-stage/2026-12-14-voice-stage-eval-c2/harness.test.cjs` exited 0 for production requests/settings, retries, progress, and history parsing. Exact process timestamps and durable console paths for these two commands were not supplied; preparation artifact timestamps above are separately identified. The probe `rtk mypy --version` exited 0 and its wrapper printed “mypy: No issues found”; this was a version probe, not a typecheck. The executor identifies the change as JavaScript-only and mypy as inapplicable.
- 2026-12-14T23:53:03Z: The executor reports scoring started approximately `23:52:30Z` using planned Command 3, `rtk proxy node evals/promptfoo/voice-stage/2026-12-14-voice-stage-eval-c2/run.cjs score --num-workers 12`. Completion, exit status, and final metrics remain pending.
- 2026-12-14T23:50:56Z: The executor reports two failed invocations of `rtk proxy node evals/promptfoo/voice-stage/2026-12-14-voice-stage-eval-c2/prepare-c2.cjs`, both before data writes. The first failed on a double-escaped regular-expression syntax error in the copied harness edit; the second parity assertion mistakenly included changed test files. The executor corrected parser escaping and restricted parity assertions to runtime files. Exact timestamps, exit codes, and durable console paths were not supplied; these remain attributed setup observations, with final preparation results pending. Neither failure is a baseline-generation run.
- 2026-12-14T23:47:26Z: The fixed-candidate request changes the voice call and the declared praise/reordering criterion, not the experiment's gate thresholds. The new holdout replaces exposed v1 eligibility. The parent experiment previously encountered Git metadata permission failures; any current failure must be observed and recorded independently.

## Next Research Directions

### Direction 1: Which measured meaning failures survive independent adjudication of the revised acknowledgment rule?

- Motivating evidence: Result 5 contains 132 meaning failures; the independent auditor identified two probable merged-acknowledgment judge defects in the first phase.
- Factor to change: In a separately authorized follow-up, adjudicate preserved draft/voiced pairs against revised T05.1 and add explicit calibration coverage for preserved-credit shortening if the owner approves.
- Factors to hold constant: Saved outputs, original labels and scores, case context, source hashes, and frozen candidate.
- Evaluation: Report adjudication agreement and substantive versus rubric-boundary failures without overwriting this run's evidence.
- Priority: High for interpreting the failure inventory before another candidate is designed.

### Direction 2: Does retained speaker-label context materially affect voice output?

- Motivating evidence: The requested plain-content input differs from raw product adapters that retain nested tutor prefixes.
- Factor to change: In a separately authorized comparison, vary only retained speaker labels in recent tutor replies.
- Factors to hold constant: Decision drafts, voice prompt/settings, role, case history meaning, repetitions, and evaluator version.
- Evaluation: Pair outputs and compare meaning, voice distinction, and first-word diversity under both input boundaries; preserve exact requests.
- Priority: Medium; this would resolve the recorded product-input limitation but is not required to reinterpret this plain-content run as passing.
