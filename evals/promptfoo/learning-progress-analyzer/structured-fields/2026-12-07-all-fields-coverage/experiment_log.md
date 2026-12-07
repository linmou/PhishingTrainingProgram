# Intent

Record the question, execution, evidence, and follow-up needed to interpret and reproduce this classifier experiment.

# Experiment: All-fields coverage classifier

## Metadata

- Log status: running — candidates 1 and 2 failed acceptance; candidate 3 comparison in progress
- Created: 2026-12-07T07:26:47Z
- Updated: 2026-12-07T07:45:06Z
- Author or agent: `/root/field_evaluation`
- Repository: `/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/structured-knowledge-coverage`
- Initial source commit: `164fed6ff931340ae98e644d397e4902227b96bd`
- Working directory: `/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/structured-knowledge-coverage`
- Results address: `output/candidate01/` (relative to this log)

## Research Questions

### RQ1: Does structured per-field evidence prevent premature whole-point coverage while preserving accurate complete coverage and legacy behavior?

- Origin: New question
- Prior result motivating this question: Not applicable
- Answer criterion: Three independent repetitions; individual macro-F1 at least 0.70; three-member ensemble macro-F1 strictly greater than 0.90 overall, in ecological cases, and in eligible holdouts; zero false full coverage for observation-only or behavior-only evidence; 100% validity; no legacy regression.

## Hypotheses

### H1 (addresses RQ1): Per-field predictions followed by all-field reduction meet the declared coverage and preservation gates.

- Expected observation: Every threshold in RQ1 passes on the declared comparable baseline/candidate evaluation.
- Rejection observation: Any RQ1 gate fails.
- Status: preregistered

## Experiment Design

- Independent factor changed: Structured target representation and prompt, together with the field-based aggregator.
- Factors held constant: Same target meaning, dialogue history, model, three independent repetitions, and unchanged baseline at `164fed6ff931340ae98e644d397e4902227b96bd`.
- Data or inputs: Source fixtures and 18 independently authored synthetic private holdouts. Exact source-fixture manifest and freeze identifiers are Unknown until supplied by the execution owner. Holdout contents remain isolated from the prompt author and were not inspected by this log writer.
- Evaluation method: Deterministic comparison against frozen classification references and production-validator checks. Semantic wording is not scored. Exact averaging, tie rules, and scorer version are Unknown pending the execution owner's frozen plan.
- Stopping rule: At most three candidates, 500 API calls, and four concurrent workers.
- Known confounders: A full live legacy baseline/candidate comparison exceeds the call budget; the execution owner must resolve evidence reuse or scope before claiming non-regression. Prompt, model, and provider settings await inspected confirmation.
- Environment: Unknown pending the execution owner's runtime, dependency, provider, and environment-file references. Credentials must not be recorded.

## Execution Commands

At planning, no commands had been supplied. The following execution records were subsequently supplied and checked against preserved run metadata. All commands used working directory `/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/structured-knowledge-coverage`; environment Node.js v25.9.0, main checkout `tutor-system/.env` variable `OAI_API_KEY`, endpoint `https://dashscope-intl.aliyuncs.com/compatible-mode/v1`, model `qwen3.5-flash`, temperature 0, max_tokens 2400, thinking disabled, JSON-object response. No seed was supplied. Exit codes below were reported by the execution owner.

### Command 1: Freeze candidate 1

- Status: Executed
- Timestamp: 2026-12-07T07:32:22.858Z (manifest timestamp)
- Exit status: 0
- Output or log: `output/candidate01/manifest.json`

```bash
rtk node evals/promptfoo/learning-progress-analyzer/structured-fields/2026-12-07-all-fields-coverage/evaluate.cjs freeze output/candidate01 --holdouts
```

### Command 2: Generate three repetitions for both variants

- Status: Executed
- Timestamp: session began 2026-12-07T07:32:34.472Z; generation interval 2026-12-07T07:32:34.474Z through 2026-12-07T07:34:23.626Z
- Exit status: 0
- Output or log: `output/candidate01/session-1796628754472.json` and `output/candidate01/generations/`

```bash
rtk node evals/promptfoo/learning-progress-analyzer/structured-fields/2026-12-07-all-fields-coverage/evaluate.cjs run output/candidate01 --num_workers 4
```

### Command 3: Report corrected scoring

- Status: Executed
- Timestamp: 2026-12-07T07:35:03.762Z (preserved report filename; before repair continuation)
- Exit status: 0
- Output or log: `output/candidate01/summary-1796628903762.json`; earlier report retained at `output/candidate01/summary-1796628863706.json`

```bash
rtk node evals/promptfoo/learning-progress-analyzer/structured-fields/2026-12-07-all-fields-coverage/evaluate.cjs report output/candidate01
```

### Command 4: Apply one production contract-repair attempt

- Status: Executed
- Timestamp: repair generation interval 2026-12-07T07:35:04.030Z through 2026-12-07T07:35:15.746Z; resulting report 2026-12-07T07:35:16.643Z
- Exit status: 0
- Output or log: `output/candidate01/repairs/` and `output/candidate01/summary-1796628916644.json`

```bash
rtk node evals/promptfoo/learning-progress-analyzer/structured-fields/2026-12-07-all-fields-coverage/repair.cjs output/candidate01
```

### Command 5: Freeze candidate 2 with corrected request packaging

- Status: Executed
- Timestamp: 2026-12-07T07:38:10.673Z
- Working directory and environment: same as Commands 1–4
- Exit status: 0 (execution-owner report)
- Output or log: `output/candidate02/manifest.json`

```bash
rtk node evals/promptfoo/learning-progress-analyzer/structured-fields/2026-12-07-all-fields-coverage/evaluate.cjs freeze output/candidate02 --holdouts
```

### Command 6: Run candidate 2 comparison

- Status: Executed
- Timestamp: session began 2026-12-07T07:38:11.136Z; generation interval 2026-12-07T07:38:11.138Z through 2026-12-07T07:39:54.646Z
- Working directory and environment: same as Commands 1–4
- Exit status: 0 (execution-owner report)
- Output or log: `output/candidate02/session-1796629091136.json`, `output/candidate02/generations/`, and `output/candidate02/summary-1796629195984.json`

```bash
rtk node evals/promptfoo/learning-progress-analyzer/structured-fields/2026-12-07-all-fields-coverage/evaluate.cjs run output/candidate02 --num_workers 4
```

## Results

At planning, no results had been produced.

### Result 1: Classification improves, but four invalid candidate outputs block acceptance

- Informs: RQ1, H1
- Run status: completed comparison with failed acceptance; overall experiment remains partial pending refinement
- Input: 29 frozen cases (12 ecological and 17 eligible holdout cases), three independent repetitions for baseline and candidate; 174 original generations and 15 contract-repair calls. The original independent holdout pool contained 18 cases; the run manifest defines the 17 included cases. No label rationale is inferred by this writer.
- Configuration: `output/candidate01/manifest.json`; settings and commands above. Baseline source revision `164fed6ff931340ae98e644d397e4902227b96bd`; execution worktree revision `63d01e5a1f8899193bb129812888627cc3904a04` plus frozen working-tree candidate. Source snapshot SHA256: baseline `8c4844a3c31d9f59a7686338865b6e9993b59ac5745620690228a3f59e8b1337`, candidate `1fcf0299c7dc61ac61dae3f6b6c85f842b3fcfe14166f692b4f70238cbb163a2`.
- Output: Per-input requests, raw model responses, parsed predictions, validity decisions and timestamps in `output/candidate01/generations/`; repair requests and responses in `output/candidate01/repairs/`. These are the durable representative input-output pairs.
- Metric definition: Whole-point covered/not-covered macro-F1 against frozen labels, computed from three-member predictions rather than averaging member scores. Individual, pooled, two-member and three-member results, confusion matrices and field classification diagnostics are preserved in the summary.

| Partition | Baseline three-member macro-F1 | Candidate three-member macro-F1 |
| --- | --- | --- |
| Overall (29 cases) | 0.7238095238095239 | 0.9722222222222222 |
| Ecological (12 cases) | 0.8285714285714285 | 0.9285714285714286 |
| Eligible holdout (17 cases) | 0.6458333333333333 | 1.0 |

- Observation: All 174 expected records exist. Classification, false-covered, pair and same-case non-regression gates pass; zero false covered predictions are listed. Four unresolved candidate contract failures remain after repair, so validity fails and `benchmark_pass` is false. These classification results do not establish legacy-suite non-regression or release readiness.
- Interpretation: The candidate supports the direction of field-based classification, but does not satisfy H1 because the required validity gate fails. A high ensemble score cannot erase invalid member outputs.
- Evidence path: `output/candidate01/summary-1796628916644.json`.
- Additional verification supplied by the execution owner: legacy tests initially passed 21/23; after read-only links to historical exports, the current test passed 1/2 with a newly shared module dependency still missing. Main agent separately reported 68 handler checks and 7 helper checks passing. Exact commands and persisted reports for these ancillary checks were not supplied to this writer, so they are contextual reports rather than independently verified experiment commands.

### Raw artifact inventory

- Results address and location: `/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/structured-knowledge-coverage/evals/promptfoo/learning-progress-analyzer/structured-fields/2026-12-07-all-fields-coverage/output/candidate01`
- Run ID: `candidate01`
- Generation commands: Commands 1–4 above
- File count: 194; total size: 3,572,740 bytes at inventory inspection
- Content hash: SHA256 `062814d9e97ed4aa122d5a4f82df4a43fe1103a1ff3029cb4c416519b4da7a4c`, calculated over JSON serialization of recursively path-sorted records `{path,size,sha256}` for every file beneath the run directory, where each file hash is SHA256 of its bytes.
- Manifest byte hash: SHA256 `1436c8a0165c5fb112ef1de8abc2d69244349cabb5bae3ab12ce4ca9f467f624`. The harness's manifest identifier `5cd2ea2fbb56aa441f6352afdeb9314e7cd14e98d46ea30acb57fb793ee110d5` is retained separately from this file-byte hash.
- Storage: local ignored output directory; raw unique evidence retained. A separate remote archival location has not been supplied.

### Result 2: Valid requests expose a false completion and recovery failure

- Informs: RQ1, H1
- Run status: completed comparison; failed acceptance
- Input: Candidate 2 frozen manifest, 31 cases and three repetitions for each variant; 186 original requests, all valid.
- Configuration: Commands 5–6 and `output/candidate02/manifest.json`; unchanged model/provider settings. Source revision and source hashes are recorded in the candidate 2 preparation entry below.
- Output and representative pairs: `output/candidate02/generations/` retains every input/request/response/parsed prediction; `output/candidate02/summary-1796629195984.json` retains expected-versus-actual classification and field diagnostics.
- Metric definition: Same whole-point macro-F1 and partition gates as Result 1.

| Partition | Baseline three-member macro-F1 | Candidate 2 three-member macro-F1 |
| --- | --- | --- |
| Overall (31 cases) | 0.7394957983193278 | 0.9295454545454546 |
| Ecological (12 cases) | 0.8285714285714285 | 1.0 |
| Development (2 cases) | 1.0 | 0.3333333333333333 |
| Holdout (17 cases) | 0.6458333333333333 | 0.9377289377289377 |

- Observation: Complete-record, validity and semantic-pair gates pass. Classification, zero-false-covered and non-regression gates fail. Case `h02` is falsely covered; the recovery probe `d13` remains incomplete. There are zero unresolved output errors. The overall score does not override the failed development partition or hard coverage gate.
- Interpretation: Correcting request packaging resolves the earlier validity problem but reveals remaining evidence-attribution and recovery defects. H1 is rejected for this candidate; refinement remains necessary.
- Evidence path: `output/candidate02/summary-1796629195984.json`, timestamp 2026-12-07T07:39:55.983Z.
- Raw artifact location: `/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/structured-knowledge-coverage/evals/promptfoo/learning-progress-analyzer/structured-fields/2026-12-07-all-fields-coverage/output/candidate02`; run ID `candidate02`; generation commands 5–6; 189 files, 2,979,315 bytes; SHA256 inventory digest `d38fc5bb52c2c6535157ab6485a009773e2e9d3595c94ec945253aac406978b2`, computed using the same sorted file-record procedure as Result 1. Raw evidence remains locally retained.

## Iterations

### Iteration 1: 2026-12-07T07:35:16.643Z

- Hypothesis: H1
- Source commit: baseline `164fed6ff931340ae98e644d397e4902227b96bd`; candidate frozen from worktree revision `63d01e5a1f8899193bb129812888627cc3904a04` with source hashes recorded in Result 1
- Files or configs changed: `learningAnalysisPrompt.ts` adds a separate structured prompt; `learningFieldCoverage.ts` adds independent field consensus; this experiment's `evaluate.cjs` adds the frozen comparison harness.
- Commands: Commands 1–4
- Results: Result 1
- Decision: revise — required validity fails despite improved whole-point classification.
- Revision note: Diagnose and correct contract validity, preserve the failed generation evidence, and require a new frozen candidate/audit before acceptance.

### Iteration 2: 2026-12-07T07:39:55.983Z

- Hypothesis: H1
- Source commit: worktree revision `63d01e5a1f8899193bb129812888627cc3904a04`, plus frozen candidate source snapshot `a83769fe898ef3000a7642ba2dbecccc7ecfb8e0bb45a4d3a89deac7fd884ef7`; baseline remains `164fed6ff931340ae98e644d397e4902227b96bd`.
- Files or configs changed: `learningAnalysisPrompt.ts` structured prompt refinement; `evaluate.cjs` request-packaging corrections; development cases add `d13` and `d14` recovery probes. Exact source snapshots and cases are pinned in the manifest.
- Commands: Commands 5–6
- Results: Result 2
- Decision: revise — false whole-point coverage and recovery/development failures prevent acceptance despite 100% validity.
- Revision note: Old holdouts become exposed after their findings inform refinement; retain them as evidence and use independently authored replacements for candidate 3.

## Corrections And Deviations

- 2026-12-07T07:35:16.643Z: Scorer correction distinguishes a baseline ineligible contradiction (consumer rejection) from malformed model output. The initial evaluator remains at `output/evaluator-initial.cjs`; both earlier summary files remain in the run directory. This corrects measurement, not model output.
- 2026-12-07T07:35:16.643Z: The initial protocol allowed no repair retries. A continuation added the production single contract-repair attempt, generating 15 additional calls without changing prompt, reference labels, or original inputs. Initial and repaired responses remain separate.
- Timestamp correction during log preparation: the caller supplied `2026-12-07T05:15:16.644Z` for the final report. Inspection showed the final summary's own `at` is `2026-12-07T07:35:16.643Z`; its filename epoch `1796628916644` corresponds to `2026-12-07T07:35:16.644Z`. This entry uses the report's recorded UTC timestamp.

## Analysis Notes

None.

### 2026-12-07T07:39:38Z: Candidate 2 preparation and request-packaging correction

- Observation: Candidate 2 froze at 2026-12-07T07:38:10.673Z; its run session began at 2026-12-07T07:38:11.136Z with four workers. The run is in progress; no candidate 2 completion or result verdict is recorded here. Evidence: `output/candidate02/manifest.json` and `output/candidate02/session-1796629091136.json`.
- Hypothesis retained: H1. Candidate 2 uses 31 cases and 186 fresh baseline/candidate calls across three repetitions. The added `development` partition contains two synthetic recovery probes; ecological and eligible-holdout partitions retain their 12 and 17 cases. No candidate 1 generations are reused.
- Changed factors: The harness now sends top-level `eligible_event_kinds=[]`; covered structured targets permit `component_signal` only; partial legacy targets exclude `initial_signal`, matching Edge request packaging. New probes `d13` and `d14` hold target/current content constant and vary lifecycle state/history to check review-to-partial recovery and subsequent fresh evidence. The format-only single contract-repair policy is retained.
- Candidate 1 disposition: Its raw evidence and failed validity verdict remain preserved, but its request-packaging deviation makes the comparison diagnostic. Candidate 2 supplies a fresh comparable baseline rather than retroactively treating the earlier results as production-equivalent.
- Frozen candidate SHA256 identifiers supplied by the main agent: prompt `aa6e03c1d23d8742f6c30d5dae08569781a4e4b42e63c4944405f5e3bee3fd49`; helper `ea5aceee8722f58f60a3752981fabf114227b82257bc29aac030d2df86002f56`; Edge `62cb8e7d28c984e847eec9b1f5f16414d2c18773a53731b2b5363893f2d26767`. Manifest candidate source snapshot SHA256 is separately `a83769fe898ef3000a7642ba2dbecccc7ecfb8e0bb45a4d3a89deac7fd884ef7`; baseline source snapshot remains `8c4844a3c31d9f59a7686338865b6e9993b59ac5745620690228a3f59e8b1337`.
- Validation reported by the execution owner: runner tests pass 5/5, including review-to-partial and fresh-evidence requirements. Historical `current.cjs` was repaired only to freeze its new shared `learningAnalysisPrompt` and `learningFieldCoverage` dependency files; `current.test.cjs` now passes 2/2 after the earlier 22/23 aggregate result. Existing labels and assertions are unchanged. Exact test commands and stored test output were not supplied to this writer; these remain attributed verification reports.
- Interpretation: Correct request packaging is necessary before using model validity failures to judge the runtime candidate. The recovery probes extend declared coverage; they are not unseen holdouts. Candidate 2 acceptance remains pending its completed outputs and required audit.

### 2026-12-07T07:45:06Z: Iteration commit and candidate 3 preparation

- Iteration 1 commit: `83a168f704350d1d77fbc6db971a119aa2f7fdef`, supplied by the execution owner and verified as an existing Git commit. This is a later provenance entry, not the source revision of candidate 1.
- Observation: Candidate 3 manifest froze at 2026-12-07T07:43:53.891Z from worktree revision `83a168f704350d1d77fbc6db971a119aa2f7fdef`; run session began 2026-12-07T07:43:54.416Z. Results remain pending in this preparation entry.
- Candidate prompt SHA256 supplied by main: `a8e1ef57c8a0ba429a7450e50501d209107f263679a2e04f73ca210d11cfc3ac`. Manifest candidate source snapshot SHA256: `5162484695419f6fceedb473b951e40e301ba684e7ef55d1135a7be017ee6874`.
- Planned comparison: 26 cases — 12 ecological, two development and 12 independently authored replacement holdouts — yield 156 logical records. The prior holdouts are exposed and retired from eligible unseen coverage, while their original evidence is retained. H1 and the acceptance thresholds remain unchanged.
- Reuse and budget: The execution owner reports 42 baseline development records reused after exact-request verification and 114 fresh calls for candidate 3. Projected cumulative requests are 489, including candidate 1's 15 repairs. This is a projection until the run completes; retries or errors must remain visible.
- Evidence: `output/candidate03/manifest.json` and `output/candidate03/session-1796629434416.json`. The source snapshots pin changed prompt behavior; no candidate 3 success or acceptance is inferred from the freeze or start.

## Next Research Directions

### Direction 1: Can contract validity be repaired while retaining the classification improvement?

- Motivating evidence: Four candidate outputs remain invalid after one contract repair, while whole-point classification gates pass.
- Factor to change: The smallest justified prompt or contract-handling correction identified by diagnosis and independent refinement audit.
- Factors to hold constant: Adopted learning policy, target meanings, provider settings, three repetitions, label provenance, and declared gates.
- Evaluation: Freeze the revised candidate; rerun affected development checks and required comparable acceptance suite within the remaining budget. If holdout feedback informs tuning, preserve the exposed cases and author independent replacement holdouts.
- Priority: High, because validity currently blocks acceptance.
