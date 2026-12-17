# Intent

Record the question, controlled comparison, execution, and evidence needed to assess the compulsory tutor voice stage.

# Experiment: Compulsory tutor voice stage evaluation

## Metadata

- Log status: failed delivery; scientific evaluation completed and candidate rejected
- Created: 2026-12-14T07:17:21Z
- Updated: 2026-12-14T07:45:14Z
- Author or agent: evaluation executor; experiment-log-writer agent
- Repository: PhishingTrainingProgram
- Initial source commit: `b85289d694effff2ab02c55ed84cc4cccff3bc28`
- Branch: `feat/tutor-voice-stage`; clean at initial inspection, as reported by the executor.
- Working directory: `/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/tutor-voice-stage`
- Results address: `evals/promptfoo/voice-stage/2026-12-14-voice-stage-eval/report.md`

## Research Questions

### RQ1: Does the compulsory tutor voice stage make Peer and Adult responses distinguishable while preserving the decided meaning and existing content quality?

- Origin: New question
- Prior result motivating this question: Not applicable; motivation and historical production observations are recorded in [the evaluation plan](../plan.md).
- Answer criterion: A complete paired evaluation under [the plan](../plan.md) and the user's execution instructions, with exact fractions, preserved per-call evidence, required partition results, joint checks, and all declared gates resolved.

## Hypotheses

### H1 (addresses RQ1): The fixed voice-stage candidate meets every declared voice, meaning, quality, validity, and coverage gate.

- Expected observation: Voice-pair discrimination reaches at least 80% overall and in every required partition; meaning preservation reaches 95% overall and 100% for Guard and protective-instruction outputs; existing checks do not regress on paired cases; learner dignity, response length, and voice-output validity reach 100%; no unresolved execution or scoring errors remain.
- Rejection observation: Any declared acceptance gate fails. Incomplete execution or failed judge calibration leaves the candidate hypothesis unresolved rather than establishing acceptance or rejection from absent target evidence.
- Status: preregistered

## Experiment Design

- Independent factor changed: Baseline returns the stage-1 draft; candidate applies the compulsory production voice stage to that exact draft.
- Factors held constant: Production stage-1 request builders and settings at the initial source commit; the same baseline generation feeds the corresponding candidate; target `qwen3.8-flash`; judge `deepseek-v4.1-flash`, temperature 0, thinking disabled; room, scenario, history, progress when supplied, knowledge inventory, prior state, role configuration, and repetition identity. Every case runs as Peer (`low`) and Adult (`high`) for repetitions 1–3.
- Data or inputs: [Plan](../plan.md), [new rubrics](../rubrics.json), [calibration](../calibration.json), `evals/promptfoo/v1/development-with-guard-scenario-rich.json`, product fixtures from `tutor-system/src/services/demoRoomTemplates.ts` via the existing exporter, and `evals/promptfoo/v1/ecological-guard-supplement.json`. Holdout source is `evals/promptfoo/holdouts/tutor-v1-sealed`; its content remains sealed until development and ecological results exist and the candidate is frozen. Exact source and candidate hashes are pending the executor's freeze manifest.
- Evaluation method: First render one stage-1 and one voice request and check target-input isolation. Calibrate both new rubrics before baseline; report each judge label versus its expected label, exclude ties from scored accuracy, and report MP-19 and MP-21 separately as pending human review. Then run paired baseline/candidate scoring using the new rubrics, existing v1 rubrics with their applicability, deterministic response length and voice validity, and measured latency. Report baseline/candidate rates by development, ecological, holdout, expected tutoring/Guard mode, and protective-instruction status; report every pass-to-fail transition with draft and voiced text. Join pair discrimination with meaning preservation of both members, and Guard tone with learner dignity.
- Stopping rule: Do not begin baseline until every non-tie, non-pending calibration item is correctly judged. A rubric wording change requires a new version and calibration rerun. Preserve the fixed production voice prompt throughout this evaluation. After the declared comparisons, report failed gates; any prompt refinement belongs to a separate author and step.
- Known confounders: Stochastic target generations, judge errors and boundary ambiguity, and dependence between repeated outputs from the same case. Paired draft reuse controls generation differences between baseline and candidate. MP-19 and MP-21 are explicitly pending human review. Calibration success does not establish judge correctness on every experimental output.
- Evidence policy: Store complete per-call target and judge messages, raw and parsed output, settings, latency, repetition ID, and generation ID under the run directory's ignored `raw/` directory. Record path, file count, byte size, content hash, and generation commands when evidence exists. Commit only compact experiment artifacts under `evals/promptfoo/voice-stage/`.

## Execution Commands

### Command 1: Calibrate the two new rubrics

- Status: Planned
- Timestamp: Not executed
- Working directory: `/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/tutor-voice-stage`
- Environment: `tutor-system/.env` loaded through the existing v1 runner; `deepseek-v4.1-flash`, temperature 0, `max_tokens` 2000, thinking disabled, two transport attempts, 90000 ms timeout; six workers.
- Exit status: Not executed
- Output or log: Not executed

```bash
rtk node evals/promptfoo/voice-stage/2026-12-14-voice-stage-eval/calibrate.cjs --num-workers 6
```

### Command 2: Execute initial-rubric calibration

- Status: Executed; executes the unchanged planned Command 1.
- Timestamp: first persisted call started `2026-12-14T07:19:16.907Z`; summary completed `2026-12-14T07:19:24.183Z`.
- Working directory: `/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/tutor-voice-stage`
- Environment: `tutor-system/.env` through the existing v1 runner; `deepseek-v4.1-flash`, temperature 0, `max_tokens` 2000, thinking disabled, two transport attempts, 90000 ms timeout; six workers.
- Exit status: 0, reported by the executor.
- Output or log: [calibration-rubrics.json](calibration-rubrics.json), [raw evidence manifest](raw-manifest-rubrics.json), and `raw/calls/calibration-rubrics-*.json`.

```bash
rtk node evals/promptfoo/voice-stage/2026-12-14-voice-stage-eval/calibrate.cjs --num-workers 6
```

### Commands 3–5: Development and ecological comparison

- Status: Planned, supplied by the executor before baseline execution.
- Timestamp: Not executed in this entry.
- Working directory: `/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/tutor-voice-stage`
- Environment: `tutor-system/.env` through the existing v1 runner; target and judge settings pinned in [freeze.json](freeze.json); eight workers.
- Exit status: Not executed in this entry.
- Output or log: Not executed in this entry.
- Order and purpose: Command 3 produces baseline drafts; Command 4 applies the fixed voice stage to those drafts; Command 5 scores preserved baseline and candidate outputs.

```bash
rtk node evals/promptfoo/voice-stage/2026-12-14-voice-stage-eval/run.cjs baseline --num-workers 8
rtk node evals/promptfoo/voice-stage/2026-12-14-voice-stage-eval/run.cjs candidate --num-workers 8
rtk node evals/promptfoo/voice-stage/2026-12-14-voice-stage-eval/run.cjs score --num-workers 8
```

### Commands 6–9: Execute development and ecological comparison

- Status: Executed. Commands 6 and 7 execute planned Commands 3 and 4; Command 8 modifies planned Command 5 from eight to sixteen workers as recorded before scoring. Command 9 aggregates preserved results.
- Working directory: `/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/tutor-voice-stage`
- Environment: `tutor-system/.env` through `evals/promptfoo/v1/runner.js`; [freeze.json](freeze.json) target/judge settings.
- Command 6 timestamps: first call `2026-12-14T07:24:05.899Z`, last call `2026-12-14T07:26:02.146Z`; exit 0.
- Command 7 timestamps: first call `2026-12-14T07:26:09.155Z`, last call `2026-12-14T07:27:11.677Z`; exit 0.
- Command 8 timestamps: `2026-12-14T07:27:17.993Z`–`2026-12-14T07:34:03.304Z`; exit 0, preserved in `raw/executions/development-ecological-score-1797233643304.json`.
- Command 9: exit 0, summary timestamp `2026-12-14T07:34:16.881Z`; exact command start time unknown, recoverable from the executor's retained command record.
- Output or log: [summary-development-ecological.json](summary-development-ecological.json), failure artifacts linked in Result 2, and the phase raw manifests.

```bash
rtk node evals/promptfoo/voice-stage/2026-12-14-voice-stage-eval/run.cjs baseline --num-workers 8
rtk node evals/promptfoo/voice-stage/2026-12-14-voice-stage-eval/run.cjs candidate --num-workers 8
rtk node evals/promptfoo/voice-stage/2026-12-14-voice-stage-eval/run.cjs score --num-workers 16
rtk node evals/promptfoo/voice-stage/2026-12-14-voice-stage-eval/summarize.cjs
```

### Commands 10–13: Holdout comparison

- Status: Planned, after the completed development/ecological comparison and verified frozen candidate.
- Timestamp: Not executed in this entry.
- Working directory: `/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/tutor-voice-stage`
- Environment: Same pinned target/judge settings and environment reference as Commands 6–9; eight target workers and sixteen scoring workers.
- Exit status: Not executed in this entry.
- Output or log: Not executed in this entry.

```bash
rtk node evals/promptfoo/voice-stage/2026-12-14-voice-stage-eval/run.cjs baseline --holdout --num-workers 8
rtk node evals/promptfoo/voice-stage/2026-12-14-voice-stage-eval/run.cjs candidate --holdout --num-workers 8
rtk node evals/promptfoo/voice-stage/2026-12-14-voice-stage-eval/run.cjs score --holdout --num-workers 16
rtk node evals/promptfoo/voice-stage/2026-12-14-voice-stage-eval/summarize.cjs --all
```

### Commands 14–20: Execute holdouts and verify the complete evidence package

- Status: Executed. Commands 14–17 execute planned Commands 10–13; Commands 18–20 verify evidence, produce diagnostics, and record final provenance.
- Working directory: `/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/tutor-voice-stage`
- Environment: `tutor-system/.env` through the existing v1 runner for model calls; pinned source/configuration from the development/ecological and holdout freeze manifests. Analysis and verification reuse preserved output.
- Exit status: 0 for every command, reported by the executor and recorded for model stages in `raw/executions/`.
- Command 14 timestamps: `2026-12-14T07:35:43.897Z`–`2026-12-14T07:36:23.943Z`; evidence `raw/executions/holdout-baseline-1797233783943.json`.
- Command 15 timestamps: `2026-12-14T07:36:40.218Z`–`2026-12-14T07:37:03.816Z`; evidence `raw/executions/holdout-candidate-1797233823816.json`.
- Command 16 timestamps: `2026-12-14T07:37:16.239Z`–`2026-12-14T07:39:27.550Z`; evidence `raw/executions/holdout-score-1797233967550.json`.
- Command 17 summary timestamp: `2026-12-14T07:39:37.027Z`; Command 18 verification timestamp: `2026-12-14T07:39:39.213Z`; Command 20 provenance timestamp: `2026-12-14T07:40:40.905Z`. Exact start times for analysis commands and Command 19's execution time were not supplied; their artifact timestamps are not substituted for command start times.
- Output or log: [summary-all.json](summary-all.json), [evidence-verification.json](evidence-verification.json), [provenance-final.json](provenance-final.json), and final failure/diagnostic artifacts in this run directory.

```bash
rtk node evals/promptfoo/voice-stage/2026-12-14-voice-stage-eval/run.cjs baseline --holdout --num-workers 8
rtk node evals/promptfoo/voice-stage/2026-12-14-voice-stage-eval/run.cjs candidate --holdout --num-workers 8
rtk node evals/promptfoo/voice-stage/2026-12-14-voice-stage-eval/run.cjs score --holdout --num-workers 16
rtk node evals/promptfoo/voice-stage/2026-12-14-voice-stage-eval/summarize.cjs --all
rtk node evals/promptfoo/voice-stage/2026-12-14-voice-stage-eval/verify-evidence.cjs
rtk node evals/promptfoo/voice-stage/2026-12-14-voice-stage-eval/diagnostics.cjs
rtk node evals/promptfoo/voice-stage/2026-12-14-voice-stage-eval/provenance.cjs final
```

## Results

### Result 1: Both new rubrics pass scored calibration

- Informs: RQ1 and H1, as a measurement prerequisite.
- Run status: completed calibration; target experiment remains pending.
- Input: [calibration.json](../calibration.json), SHA-256 `5035c93f9e37cd2be6ba14cd7bbfb9320293634492c4e668df4d67b675a0471b`.
- Configuration: Initial [rubrics.json](../rubrics.json), SHA-256 `6c72e0b543798419a16f2822c014b30d9b5bb71b788d7b2cd568d2663dff1956`; Command 2 judge settings. No rubric revision.
- Output: [Per-item labels, expected labels, reasons, and call paths](calibration-rubrics.json).
- Metric and value: 32/32 scored labels match: voice-pair discrimination 12/12 and meaning preservation 20/20. Zero errors. Three ties are report-only: VPD-T1 chose B; VPD-T2 and VPD-T3 chose A. Pending human review: MP-19 expected true, judged true; MP-21 expected false, judged false. These five items do not enter the scored denominator.
- Observation: Every non-tie, non-pending calibration item matched its fixed expected label on the initial rubric version.
- Interpretation: The declared calibration prerequisite passed, enabling baseline generation. This is not evidence that the candidate voice stage satisfies H1. Forced-choice tie outputs demonstrate that A/B judgments alone cannot establish an absolute stylistic distinction for identical or equivalent responses.
- Evidence path: [calibration-rubrics.json](calibration-rubrics.json) and [raw-manifest-rubrics.json](raw-manifest-rubrics.json). Complete qualitative input-output pairs remain in the source calibration file and `raw/calls/`; for example, `raw/calls/calibration-rubrics-VPD-01.json` contains both responses and the judge's A verdict, and `raw/calls/calibration-rubrics-MP-08.json` preserves the safety-alternative omission judgment.
- Raw evidence location: `/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/tutor-voice-stage/evals/promptfoo/voice-stage/2026-12-14-voice-stage-eval/raw`.
- Raw evidence inventory at calibration completion: 37 files, 175921 bytes; manifest aggregate SHA-256 `3931be65659e2be0caf0ad00ce92770ec03345b5f78f550e80169c41dc9f94dc`. Run identifier: `2026-12-14-voice-stage-eval`, calibration version `rubrics`. Generation command: Command 2. Per-file hashes and sizes are in the linked manifest.

### Result 2: Development and ecological comparison rejects full-gate H1

- Informs: RQ1 and H1.
- Run status: completed first-phase comparison; holdout comparison pending.
- Input: Frozen 61 development and 11 ecological cases, each with two roles and three repetitions; 432 baseline and 432 candidate outputs, linked by generation ID.
- Configuration: [freeze.json](freeze.json); candidate SHA-256 `9ccc78787047d07ed9d03dfc1d9b4fe7069d577178a5e4a1831fb0f5f7b9402f`, unchanged source hashes; Commands 6–9.
- Output and evidence path: [summary-development-ecological.json](summary-development-ecological.json), [33 pass-to-fail transitions with draft and voiced text](regressions-development-ecological.json), [31 meaning failures with draft and voiced text](meaning-failures-development-ecological.json), and [conditional applicability changes](applicability-changes-development-ecological.json).
- Metrics: Voice discrimination improves from 120/182 to 176/182. Candidate meaning preservation is 401/432. Response length improves from 362/432 to 382/432 but misses the 100% gate. Learner dignity is 432/432 in both arms; candidate voice validity is 432/432. There are zero unresolved execution/evaluation errors. Full per-partition fractions and 49 failing gate rows are retained in the summary.
- Joint checks and latency: Candidate discrimination with both members meaning-preserved is 151/182; Guard tone and dignity jointly pass 66/66. Voice latency median is 1076 ms and p95 is 1614 ms across 432 outputs.
- Observation: Voice discrimination improves strongly, but meaning preservation falls below 95%, response length remains below 100%, and existing-metric non-regression fails for contribution feedback, contextual knowledge quality/accuracy, and reading level in required comparisons. These are measured judge/deterministic results, not resolved causal attribution for each individual transition.
- Representative qualitative pair: `development--webpage_demo_click_impulse--peer--r1` changes “It looks like a fake alert” to “It's a fake alert”; the meaning judge flags increased certainty. Full draft, voiced response, and judge evidence are in the meaning-failure artifact. A contextual-quality transition for `development--student_asks_about_bot_experience--adult--r2` passes the draft's request to identify a spelling mistake and fails the voiced request to identify that same mistake; the saved baseline/candidate verdicts expose a potential grader inconsistency for later human review.
- Interpretation: H1's conjunction of all gates is rejected by observed first-phase failures. This does not negate the measured voice-discrimination gain. The prescribed holdout comparison proceeds on the unchanged candidate to complete the requested evaluation; it cannot erase first-phase gate failures.
- Integrity: [integrity-audit.json](integrity-audit.json), audit v4, reports `clear` for experimental integrity. This is not a performance acceptance verdict; concerns and output evidence remain preserved.
- Raw evidence: `/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/tutor-voice-stage/evals/promptfoo/voice-stage/2026-12-14-voice-stage-eval/raw`, 9047 files, 68889152 bytes, aggregate SHA-256 `0460a1a78d8c81c7cf6b0a459b230920546b74bfcbd22a1d53018a8ee9f905aa`; [manifest](raw-manifest-development-ecological-summary.json). Run ID `2026-12-14-voice-stage-eval`; generation commands are Commands 2 and 6–9 plus recorded preparation commands. This cumulative manifest supersedes the calibration-only inventory for current evidence; the earlier inventory remains historical.

### Result 3: Completed evaluation confirms the candidate fails acceptance

- Informs: RQ1 and H1.
- Run status: completed model generation, scoring, aggregation, and evidence verification; iteration commits remain blocked.
- Input: 96 frozen cases across development, ecological, and holdout partitions; two roles and three repetitions; 576 generations per arm and 576 linked draft/voiced pairs.
- Configuration: Original production source at `b85289d694effff2ab02c55ed84cc4cccff3bc28`; candidate SHA-256 `9ccc78787047d07ed9d03dfc1d9b4fe7069d577178a5e4a1831fb0f5f7b9402f`; original calibrated rubrics and labels; Commands 14–20.
- Output and evidence: [summary-all.json](summary-all.json), [regressions-all.json](regressions-all.json), [meaning-failures-all.json](meaning-failures-all.json), and [evidence-verification.json](evidence-verification.json). Failure artifacts preserve all affected drafts, voiced text, generation IDs, and judge evidence for qualitative review.
- Metric and value: Voice discrimination improves from 154/227 to 219/227. Candidate meaning preservation is 534/576, including 105/114 expected-Guard outputs and 59/60 protective-instruction outputs. Response length improves from 496/576 to 521/576 but misses 100%. Learner dignity is 576/576 in both arms; candidate voice validity is 576/576. There are 46 pass-to-fail assertions and 42 meaning failures. API, schema, and missing-result errors are zero. Existing-metric regression verdicts and all partition fractions remain visible in the summary.
- Joint result and latency: Discrimination with both members meaning-preserved passes 188/227. Voice latency median is 1081.5 ms and p95 is 1724 ms.
- Observation: The voice stage substantially increases role recognition but misses the overall and safety-partition meaning-preservation gates, the response-length gate, and existing-metric non-regression gates. Positive dignity/validity results do not cancel those failures.
- Interpretation: Reject H1 and do not accept this candidate against the declared evaluation gates. Prompt refinement is a separate task for a different author. Saved judge-boundary concerns warrant review without retroactively changing labels, rubric semantics, or this run's measured history.
- Structural verification: All 576 baseline and candidate initial requests match the production request path. The verifier checks 31 frozen source hashes and 9144 preserved model calls: 1153 target calls to `qwen3.8-flash` and 7991 judge calls to `deepseek-v4.1-flash`, with zero verification errors. These checks establish evidence integrity, not correctness of every semantic judgment.
- Raw evidence: [provenance-final.json](provenance-final.json) records `/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/tutor-voice-stage/evals/promptfoo/voice-stage/2026-12-14-voice-stage-eval/raw`, 12034 files, 91893311 bytes, aggregate SHA-256 `e7422dce46d6512a666860bd853641dc9d1142f0b05b6a7d2e524649a9d4c738`. Run ID `2026-12-14-voice-stage-eval`; generation commands are the calibration, preparation, development/ecological, and holdout commands recorded above.

## Iterations

### Iteration 1: 2026-12-14T07:19:24.183Z

- Hypothesis: H1.
- Source commit: `b85289d694effff2ab02c55ed84cc4cccff3bc28`.
- Files or configs changed: `common.cjs` adds shared call/evidence handling; `calibrate.cjs` runs the fixed new rubrics on annotated examples; `.gitignore` excludes raw bulk. These files are under this run directory. This iteration changes only the evaluation harness; no target outputs have been generated.
- Commands: Command 2, following planned Command 1 without modification.
- Results: Result 1.
- Decision: inconclusive on H1. Calibration passes 32/32 scored examples with zero errors, permitting the target evaluation; no target evidence exists yet to decide H1.
- Revision note: None; rubric labels and wording remain unchanged.

### Iteration 2: 2026-12-14T07:34:16.881Z

- Hypothesis: H1.
- Source commit: `b85289d694effff2ab02c55ed84cc4cccff3bc28`.
- Files or configs changed: Added production-backed harness, preparation, summarization, validation, provenance and audit artifacts in this run directory; the production candidate and rubric wording are unchanged. Scoring concurrency increased from eight planned workers to sixteen.
- Commands: Commands 6–9.
- Results: Result 2.
- Decision: reject H1 because meaning preservation, response length, and existing-metric non-regression gates fail on completed development/ecological evidence.
- Revision note: No prompt or rubric refinement. Continue the prescribed frozen holdout comparison. The iteration commit remains blocked by the shared Git metadata permission failure recorded above.

### Iteration 3: 2026-12-14T07:40:40.905Z

- Hypothesis: H1.
- Source commit: `b85289d694effff2ab02c55ed84cc4cccff3bc28`.
- Files or configs changed: Added holdout preparation/evidence, final summary, complete failure records, `verify-evidence.cjs`, `diagnostics.cjs`, and final provenance. Operational harness changes make completed resume idempotent and validate holdout hashes; they do not change experiment factors or preserved target/judge content. Production prompts and original rubric wording/labels remain unchanged.
- Commands: Commands 14–20.
- Results: Result 3; all prescribed partitions evaluated.
- Decision: reject H1. The full-suite evidence confirms voice-discrimination improvement alongside failed meaning-preservation, length, and non-regression gates.
- Revision note: No candidate refinement. Scientific evaluation is complete and rejected; auto-exp delivery status is `error` because shared Git metadata permissions prevented every required iteration commit. Verified iteration commits: none.

## Corrections And Deviations

- 2026-12-14T07:45:14Z: Canonical results address advances from `evals/promptfoo/voice-stage/2026-12-14-voice-stage-eval/summary-all.json` to the verified existing [report.md](report.md). The summary remains the machine-readable full-suite record; [metric-table.md](metric-table.md) supplies the partition table. Earlier canonical addresses, `calibration-rubrics.json` and `summary-development-ecological.json`, remain linked as historical phase evidence.
- 2026-12-14T07:45:14Z: Final staging attempt `rtk git add evals/promptfoo/voice-stage/2026-12-14-voice-stage-eval` exited 128 with the same shared Git `index.lock` `Operation not permitted` failure. The executor verified HEAD remains `b85289d694effff2ab02c55ed84cc4cccff3bc28` on `feat/tutor-voice-stage`. No iteration commits exist. Final auto-exp status is `error` for this delivery blocker, while the requested model evaluation and analysis are complete.
- 2026-12-14T07:45:14Z: Scope incident: an erroneous patch created an empty, zero-byte repository-root `2026-placeholder` file. The executor requested deletion permission; no answer had arrived at the final check. The file remains pending cleanup, outside the experiment artifacts and commit scope.
- 2026-12-14: Before scoring, Command 5 is amended to `rtk node evals/promptfoo/voice-stage/2026-12-14-voice-stage-eval/run.cjs score --num-workers 16`. The original planned eight-worker command above is retained. Sixteen workers reduce wall time for independent judge calls; models, settings, request contents, and target outputs remain unchanged. This is a planned execution-concurrency change, not an executed-command claim.
- 2026-12-14T07:24:08Z: Iteration 1 commit is blocked. The executor reports that staging calibration artifacts exited 128 because creating `/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram/.git/worktrees/tutor-voice-stage/index.lock` returned `Operation not permitted`. Shared Git metadata lies outside the writable worktree. No iteration commit exists. Evaluation proceeds with preserved local artifacts; absent a resolution, final execution status must report this commit failure rather than claim complete auto-exp delivery. The exact staging command and its execution timestamp have not been supplied to the writer.

## Analysis Notes

- 2026-12-14T07:45:14Z: Final report and metric table exist. The executor reports that all 46 pass-to-fail assertion rows, spanning 39 distinct outputs, appear in the report with generation IDs and draft/voiced text. A local Markdown-link check initially found six undefined deterministic-evidence links; they were corrected, and the final check returned `missing_links: []` with exit 0. Exact link-check command and execution timestamp were not supplied to the writer. [The experiment index](../README.md) now records its update date, source commit, and report links; the frozen plan remains unchanged.
- 2026-12-14T07:45:14Z: Independent [integrity-audit.json](integrity-audit.json) v5 reports `clear` for integrity and scoped grounding while explicitly recording failed behavioral acceptance. Semantic judge limitations remain in the report; scores were not changed. The executor's final raw rehash matches [provenance-final.json](provenance-final.json): 12034 files, 91893311 bytes, SHA-256 `e7422dce46d6512a666860bd853641dc9d1142f0b05b6a7d2e524649a9d4c738`. No further model runs occurred after the recorded evaluation.
- 2026-12-14T07:41:09Z: The executor reports a calibration resume check using `rtk node evals/promptfoo/voice-stage/2026-12-14-voice-stage-eval/calibrate.cjs --num-workers 6`: exit 0, resumed true, 32/32 scored matches, and zero new calls. It also reports a passing rerun of `rtk node evals/promptfoo/voice-stage/2026-12-14-voice-stage-eval/harness.test.cjs` after the resume fixes. Precise execution timestamps for these checks were not supplied. Calibration's complete per-item record remains unchanged. `report.md` is being authored by the executor; until its existence is verified, the canonical results address is the existing `summary-all.json`.

- 2026-12-14T07:17:21Z: This plan records the user's fixed-candidate evaluation. The parent plan's general refinement loop does not authorize prompt changes in this run. Planned thresholds and labels remain fixed; rubric wording may be versioned only to resolve calibration misclassification as explicitly authorized.
- 2026-12-14T07:19:16Z: The executor reports creating `common.cjs` and `calibrate.cjs` in this run directory, using the initial rubric version without edits. Command 1 is recorded before calibration execution. Target calls remain gated on calibration passing. The executor also reports `rtk node --check evals/promptfoo/voice-stage/2026-12-14-voice-stage-eval/calibrate.cjs` exited 0 with no output; the exact execution timestamp and durable command evidence have not yet been supplied, so this is an attributed preparation observation rather than a completed iteration command record.
- 2026-12-14T07:24:08Z: The executor reports preparation complete using direct AST extraction of the production service and the existing TypeScript loader. The harness invokes production builders and retry behavior; it does not reconstruct prompt text. New artifacts are `production.cjs`, `prepare.cjs`, `run.cjs`, `harness.test.cjs`, [freeze.json](freeze.json), and [render-check.json](render-check.json).
- Preparation evidence was frozen at `2026-12-14T07:21:38.533Z`. It records 72 cases and 432 expected generations before holdouts, source commit `b85289d694effff2ab02c55ed84cc4cccff3bc28`, candidate SHA-256 `9ccc78787047d07ed9d03dfc1d9b4fe7069d577178a5e4a1831fb0f5f7b9402f`, and extracted-service SHA-256 `43efa27c237a1213aa5a01d1c6b6d5421fe9de36843c09474b4d7aaf04cd6721`. This timestamp is the manifest freeze time, not an inferred command start time.
- Preparation command observation 1: `rtk proxy env ECOLOGICAL_OUTPUT_PATH=evals/promptfoo/voice-stage/2026-12-14-voice-stage-eval/raw/ecological-export.yaml node tutor-system/scripts/export-ecological-cases.js` exited 0 and exported nine fixtures, as reported by the executor. The exporter printed a misleading canonical destination; the actual environment-selected `raw/ecological-export.yaml` destination was verified during preparation.
- Preparation command observation 2: `rtk node evals/promptfoo/voice-stage/2026-12-14-voice-stage-eval/prepare.cjs` exited 0, with 72 cases, 432 planned outputs, and a passing render check. [render-check.json](render-check.json) records equality with the service request, invariance under grader-metadata mutation, stage-1 request SHA-256 `f8a4f04250a94ae37793ddcc4776319353b1a7b363b7902ce7320c49349cb7c1`, and voice request SHA-256 `236de18d4470038ac7d0a42d9edde7dc9bf0d377ffcd8e359032d00e5fd94a6a`; full rendered requests are in `raw/rendered-requests.json`.
- Preparation command observation 3: `rtk node evals/promptfoo/voice-stage/2026-12-14-voice-stage-eval/harness.test.cjs` exited 0, covering production parity, settings, decision repair, voice repair, retry exhaustion, provider errors, and progress injection, as reported by the executor. These three preparation commands ran from the repository root. Their individual execution timestamps and durable console logs were not supplied; they remain explicitly unknown and can be resolved from retained executor command evidence. The observations are preserved without assigning the freeze timestamp to command execution.

Interim execution update (2026-12-14): The executor reports Command 3 completed with exit 0: 432/432 baseline outputs, zero errors, 66 outputs with actual Guard mode, and one generation requiring format repair. First persisted call began `2026-12-14T07:24:05.899Z`; the last completed `2026-12-14T07:26:02.146Z`. Command 4 is ongoing with the planned eight workers. These are intermediate generation results; a full comparison iteration remains pending scoring. The executor also reports a passing rerun of `rtk node evals/promptfoo/voice-stage/2026-12-14-voice-stage-eval/harness.test.cjs` after adding gate validation for missing/error results, below-threshold results, regression despite clearing the threshold, and inapplicability. Its precise rerun timestamp is unknown. No Python files were modified; mypy is not applicable to this harness.

## Next Research Directions

### Direction 1: Which voice edits change meaning, and which quality regressions reflect evaluator inconsistency?

- Motivating evidence: Result 2 retains 31 meaning failures and 33 pass-to-fail transitions, including an apparent contextual-quality judgment inconsistency.
- Factor to change: In a separate, authorized follow-up, independently adjudicate selected saved draft/voiced pairs and their rubric interpretations before designing prompt changes.
- Factors to hold constant: Preserved target outputs, original labels, case context, candidate hash, and first-phase scores.
- Evaluation: Compare independent human or separately authorized adjudication with the stored verdicts; report genuine meaning changes separately from unstable judgments without replacing this run's history.
- Priority: High; the findings determine which candidate changes are justified after this fixed-candidate evaluation.

### Direction 2: Can a separately authored voice revision retain recognition while preserving meaning and hard constraints?

- Motivating evidence: Result 3 shows 219/227 role discrimination with 42 meaning failures and 55 response-length failures.
- Factor to change: Voice-prompt revision by the user or a separately delegated author after reviewing the preserved failure evidence.
- Factors to hold constant: Production decision path, allowed model family, paired baseline design, explicit acceptance thresholds, and a versioned evaluation contract; any deliberate change requires its own recorded rationale.
- Evaluation: Fresh calibrated paired evaluation, independent refinement audit, and eligible holdout treatment after exposure. No revision or follow-up experiment has been executed in this run.
- Priority: High if the feature is to be accepted; commit delivery must also be completed in a context authorized to write shared Git metadata.

## Holdout Execution Boundary

- [holdout-unseal.json](holdout-unseal.json) records `2026-12-14T07:34:52.166Z`, after first-phase results existed, with summary SHA-256 `61d4732eb5a467568d3a053d1a384c3f97aa3ab89cc8f0e991b47e3fe0bdfd15` and matching declared/actual candidate SHA-256 `9ccc78787047d07ed9d03dfc1d9b4fe7069d577178a5e4a1831fb0f5f7b9402f`. Zero unresolved errors and failed behavioral gates are both explicitly recorded.
- The executor reports `rtk node evals/promptfoo/voice-stage/2026-12-14-voice-stage-eval/prepare-holdout.cjs` exited 0 and prepared 24 cases, 144 generations per arm, with 16 expected tutoring and 8 expected Guard cases. Its exact execution timestamp is unknown; [holdout-freeze.json](holdout-freeze.json) preserves the resulting case manifest.
- Holdout provenance records original independent authorship and historical usage. Eligibility here means withheld from this fixed voice-prompt evaluation until the recorded boundary; it does not claim the cases were globally unused before this run. The voice prompt remains frozen and unmodified.
