# Intent

Record the question, execution, evidence, and follow-up needed to interpret and reproduce this classifier experiment.

# Experiment: All-fields coverage classifier

## Metadata

- Log status: execution complete; benchmark failed; final independent audits complete
- Created: 2026-12-07T07:26:47Z
- Updated: 2026-12-07T07:57:53Z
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

### Command 7: Freeze candidate 3 with replacement holdouts

- Status: Executed
- Timestamp: 2026-12-07T07:43:53.891Z
- Working directory and environment: same as Commands 1–4
- Exit status: 0 (execution-owner report)
- Output or log: `output/candidate03/manifest.json`

```bash
rtk node evals/promptfoo/learning-progress-analyzer/structured-fields/2026-12-07-all-fields-coverage/evaluate.cjs freeze output/candidate03 --replacement
```

### Command 8: Reuse exact baseline requests

- Status: Executed
- Timestamp: between the candidate 3 freeze at 2026-12-07T07:43:53.891Z and run-session start at 2026-12-07T07:43:54.416Z; separate command timestamp not retained in supplied metadata
- Working directory and environment: same as Commands 1–4
- Exit status: 0 (execution-owner report)
- Output or log: 42 records in `output/candidate03/generations/` with `reused_from` and `original_manifest_hash`; original generation times remain 2026-12-07T07:38:11.138Z through 2026-12-07T07:38:30.162Z

```bash
rtk node evals/promptfoo/learning-progress-analyzer/structured-fields/2026-12-07-all-fields-coverage/evaluate.cjs reuse-baseline output/candidate03 output/candidate02
```

### Command 9: Generate remaining candidate 3 comparison records

- Status: Executed
- Timestamp: session began 2026-12-07T07:43:54.416Z; fresh-generation interval 2026-12-07T07:43:54.444Z through 2026-12-07T07:45:07.317Z
- Working directory and environment: same as Commands 1–4
- Exit status: 0 (execution-owner report)
- Output or log: `output/candidate03/session-1796629434416.json`, `output/candidate03/generations/`, and `output/candidate03/summary-1796629508144.json`

```bash
rtk node evals/promptfoo/learning-progress-analyzer/structured-fields/2026-12-07-all-fields-coverage/evaluate.cjs run output/candidate03 --num_workers 4
```

### Commands 10–12: Freeze, reuse baseline, and run candidate 4

- Status: Executed; each exit status 0 (execution-owner report)
- Working directory and environment: same as Commands 1–4
- Command 10 timestamp: manifest freeze 2026-12-07T07:51:33.201Z
- Command 11 timestamp: after freeze and before the run-session start; no separate timestamp supplied. Reused records retain original generation times 2026-12-07T07:38:11.138Z through 2026-12-07T07:38:30.162Z.
- Command 12 timestamp: session start 2026-12-07T07:51:54.837Z; fresh generations 2026-12-07T07:51:54.882Z through 2026-12-07T07:53:06.629Z
- Output or log: `output/candidate04/manifest.json`, `output/candidate04/session-1796629914837.json`, `output/candidate04/generations/`, and `output/candidate04/summary-1796629987960.json`

```bash
rtk node evals/promptfoo/learning-progress-analyzer/structured-fields/2026-12-07-all-fields-coverage/evaluate.cjs freeze output/candidate04 --final-holdouts
rtk node evals/promptfoo/learning-progress-analyzer/structured-fields/2026-12-07-all-fields-coverage/evaluate.cjs reuse-baseline output/candidate04 output/candidate02
rtk node evals/promptfoo/learning-progress-analyzer/structured-fields/2026-12-07-all-fields-coverage/evaluate.cjs run output/candidate04 --num_workers 4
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

### Result 3: Replacement holdouts pass, but recovery still fails

- Informs: RQ1, H1
- Run status: completed comparison; failed acceptance
- Input: 26 frozen cases; 156 logical records, comprising 42 hash-verified exact-input/request/settings baseline records reused from candidate 2 and 114 fresh requests. Cumulative API calls through candidate 3 are 489.
- Configuration: Candidate 3 manifest and Commands 7–9; source snapshot SHA256 `5162484695419f6fceedb473b951e40e301ba684e7ef55d1135a7be017ee6874`; prompt SHA256 `a8e1ef57c8a0ba429a7450e50501d209107f263679a2e04f73ca210d11cfc3ac`.
- Output and representative pairs: `output/candidate03/generations/` preserves original and reused inputs/responses with provenance; `output/candidate03/summary-1796629508144.json` preserves classification rows and supporting gates.
- Metric definition: Unchanged whole-point macro-F1 and partition gates.

| Partition | Baseline three-member macro-F1 | Candidate 3 three-member macro-F1 |
| --- | --- | --- |
| Overall (26 cases) | 0.8074074074074074 | 0.9585326953748007 |
| Ecological (12 cases) | 0.8285714285714285 | 1.0 |
| Development (2 cases) | 1.0 | 0.3333333333333333 |
| Replacement holdout (12 cases) | 0.7482517482517483 | 1.0 |

- Observation: All 156 records are valid. Ensemble false-covered and pair gates pass, but classification and non-regression fail on the development partition. `d13` emits empty events in all three candidate repetitions. Individual `e10` repetition 3 falsely covers despite zero ensemble false-covered results. The independent `coverage_schema_review` auditor reports `changes_required` for candidate 3.
- Interpretation: The candidate improves ordinary classification and passes the replacement holdout slice but fails the required recovery behavior; H1 and acceptance remain unsatisfied. An ensemble-only false-coverage result does not establish perfect individual classification.
- Holdout provenance: replacement author `replacement_holdouts`; frozen SHA256 `48db929df54a53ce9ac5fdea7326a9a959047eb6ee68d67f34b3e51b862e938a`. Earlier holdouts are exposed and retired from unseen coverage; their failed evidence is retained.
- Evidence path: `output/candidate03/summary-1796629508144.json`, timestamp 2026-12-07T07:45:08.143Z.
- Raw artifact location: `/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/structured-knowledge-coverage/evals/promptfoo/learning-progress-analyzer/structured-fields/2026-12-07-all-fields-coverage/output/candidate03`; run ID `candidate03`; generation commands 7–9; 160 files, 2,985,318 bytes at inspection; sorted inventory SHA256 `b9beca535b568586d7d8e73aa70f7318579dad3e6187a6d5fc74038895ac2a3e`, using Result 1's procedure. This inventory also retains later summary `summary-1796629699401.json`; Result 3's primary cited summary remains unchanged.

### Result 4: Recovery improves, but unseen false completion rejects candidate 4

- Informs: RQ1, H1
- Run status: completed comparison; failed acceptance
- Input: 26 cases, 156 valid logical records; 42 exact baseline development reuses and 114 fresh requests. Cumulative API requests: 606.
- Configuration: Candidate 4 manifest; frozen Git revision `fe92ffc5daa8f561cd38765c413e3771fe3ed0d6` with working-tree candidate snapshot SHA256 `711726edad7495671087ccd5141fb94c25be185e802f64dde58a0857dd342014`; prompt and helper identifiers are recorded in the candidate 4 preparation entry. Baseline source hash remains unchanged.
- Output and representative pairs: complete requests, responses, parsed outputs and reuse provenance at `output/candidate04/generations/`; summary `output/candidate04/summary-1796629987960.json`, timestamp 2026-12-07T07:53:07.959Z.
- Metric definition: Unchanged whole-point macro-F1 and hard gates; false coverage checks apply to every individual repetition and ensembles.

| Partition | Baseline three-member macro-F1 | Candidate 4 three-member macro-F1 |
| --- | --- | --- |
| Overall | 0.7303703703703703 | 0.880184331797235 |
| Ecological | 0.8285714285714285 | 1.0 |
| Development | 1.0 | 1.0 |
| Final holdout | 0.5804195804195804 | 0.7482517482517483 |

- Observation: All three candidate repetitions make identical whole-point decisions. Cases `f08`, `f09` and `f12` are falsely completed in all repetitions: nine individual false completions and three ensemble false completions. Semantic pair `fp4` fails. Classification, false-covered and pair gates fail; validity, completeness and same-case non-regression pass. Passing the two development probes does not establish generalization.
- Field-verdict diagnostics: three-member macro-F1 is 0.6606837606837608 overall, 0.8412698412698413 ecological, 1.0 development and 0.7049071618037135 holdout. These diagnostics are not substituted for the primary coverage gates.
- Interpretation: The ablation-informed change fixes the tested recovery problem but does not meet the all-fields semantic sufficiency requirement. H1 is rejected for this candidate. The benchmark provides no acceptance or release claim.
- Independent review: Final candidate 4 audit file remains pending; the development review already reports `changes_required` for false contradiction judgments on observation-only text. A post-run independent holdout-label audit is authorized without label edits or reruns; confirmations and disputes must be reported separately from frozen-gold scores.
- Raw artifact location: `/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/structured-knowledge-coverage/evals/promptfoo/learning-progress-analyzer/structured-fields/2026-12-07-all-fields-coverage/output/candidate04`; run ID `candidate04`; commands 10–12; 159 files, 2,639,793 bytes; sorted inventory SHA256 `35002016754e63e9cb3b9e3fb88357aaa3ab62eed50030aa11e01cbe4f550a7b` using Result 1's procedure.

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

### Iteration 3: 2026-12-07T07:45:08.143Z

- Hypothesis: H1
- Source commit: `83a168f704350d1d77fbc6db971a119aa2f7fdef` plus frozen candidate source/prompt hashes recorded in Result 3.
- Files or configs changed: `learningAnalysisPrompt.ts` prompt refinement by `/root/field_evaluation` with main-agent authorization; independent replacement holdouts; exact-request baseline reuse in the experiment harness. The refinement auditor is a separate agent.
- Commands: Commands 7–9
- Results: Result 3
- Decision: revise — recovery classification and non-regression fail; independent audit remains `changes_required`.
- Revision note: Main authorized a three-call diagnostic that removes only prior `field_evidence` from `d13`, with runtime unchanged. That diagnostic is pending; it is not candidate 4 or a wider budget authorization.

### Iteration 4: 2026-12-07T07:53:07.959Z

- Hypothesis: H1
- Source commit: frozen manifest `fe92ffc5daa8f561cd38765c413e3771fe3ed0d6` plus candidate source snapshot recorded in Result 4. Later runtime commits do not replace this evidence.
- Files or configs changed: structured request builder omits prior `field_evidence` only from model input; prompt clarifies current-message judgment and server ownership of saved proofs; independently authored final holdouts replace exposed holdouts.
- Commands: Commands 10–12
- Results: Result 4
- Decision: reject — required classification, false-completion and pair gates fail.
- Revision note: No further calls are currently authorized. Preserve frozen gold and raw responses; complete independent audit and separately report any label disputes.

## Corrections And Deviations

- 2026-12-07T07:57:53Z: Final-review correction. Earlier entries stating that candidate 4's final audit or holdout-label review was pending are superseded by `audit-candidate04.json` and `final-holdout-label-audit.json`, both present and JSON-valid. Independent reviewer `/root/coverage_schema_review` returned `changes_required` on the candidate, including false behavior-contradiction judgments for observation-only `e08` and other field-fidelity failures. The independent label audit confirms all three false-covered findings and all nine incorrect repeated generations; no frozen gold labels changed. Execution and final review are complete; benchmark acceptance fails. `run-record.md` is the final run report. No refinement or further calls remain authorized within this requested run; 606 API calls were used. Optional future research does not change this verdict.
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

### 2026-12-07T07:48:20Z: Iteration 2 commit and operational boundary

- Iteration 2 commit: `fe92ffc5daa8f561cd38765c413e3771fe3ed0d6`, supplied by the execution owner and verified as an existing Git commit.
- Operational observation supplied by the execution owner: The helper UI predicate changed concurrently to require `target_revision`; Edge validator and voter were unchanged and frozen evaluated source remains retained. The scorer now passes the authoritative revision and stamps current proof. This must remain distinct from the candidate 3 prompt experiment rather than silently treating current helper contents as frozen source.
- Diagnostic status: Main authorized three calls under `output/prior-evidence-ablation`, removing only prior `field_evidence` from `d13`; results pending in this entry. No diagnostic conclusion is recorded.
- Budget clarification: The three-candidate/500-call checkpoint was an internal caller checkpoint, not a user cap. This record does not authorize a broader run budget; further scope requires explicit main-agent authorization.

### 2026-12-07T07:51:19Z: Prior-evidence diagnostic and candidate 4 preparation

- Observation: The prior-evidence ablation produced three valid outputs, each demonstrating both required fields, compared with three empty-event outputs for unchanged candidate 3 `d13`. The only diagnostic factor removed was prior `field_evidence`; this supports investigating supplied prior proofs as a cause of suppression, without proving broad generalization.
- Diagnostic command (Executed, exit 0 reported by the execution owner): `rtk node evals/promptfoo/learning-progress-analyzer/structured-fields/2026-12-07-all-fields-coverage/diagnose-prior.cjs --num_workers 3`. Working directory and provider/environment are the same as Commands 1–4. Generation interval: 2026-12-07T07:47:44.913Z through 2026-12-07T07:47:48.920Z.
- Diagnostic results and representative input-output pairs: `output/prior-evidence-ablation/d13-1.json`, `d13-2.json`, and `d13-3.json`, each preserving request, response, parsed result, source-prompt/manifest references and timestamps. Result informs H1 and Direction 1; cumulative API calls are 492.
- Diagnostic artifact inventory: run ID `prior-evidence-ablation`; absolute location `/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/structured-knowledge-coverage/evals/promptfoo/learning-progress-analyzer/structured-fields/2026-12-07-all-fields-coverage/output/prior-evidence-ablation`; three files, 42,988 bytes; SHA256 sorted inventory digest `d9cb95bfa6437f3b4a1acbf6aa9e67601e8c5de00b4261e395ec7be5ba6088a8` using Result 1's procedure; generation command recorded immediately above.
- Authorization: Main explicitly authorized one further acceptance candidate, candidate 4, and a caller-selected cumulative budget of at most 750 API calls. The former three-candidate/500-call limit was main's internal checkpoint, not a direct user cap. Acceptance thresholds remain unchanged.
- Candidate 4 changed factors: The request builder omits only `field_evidence` from structured model inputs while retaining server/DB evidence and the legacy baseline path. A minimal prompt clarification states that the server owns saved proofs and the model judges the current message. Frozen prompt SHA256 `5452d3a563601ee7b3671604f223247100ef734c80b0894e37570df359b266f7`; helper SHA256 `5bd3176d138ddd576518410947262f3802a5983f5fc08af3604c0405e04a314b` (identifiers supplied by main).
- Candidate 4 holdout preparation: 12 independently authored cases at `output/final-holdouts.json`, SHA256 `f409b1c89cc2a06526073ba33d9ae509d5fceb0577513961eae5775d300ef061`; author `final_holdouts` had no prompt or previous-case access. Four cases expect covered and eight expect not covered. These are replacement unseen cases, not reclassified old holdouts.
- Candidate 4 planned execution: 114 fresh calls plus 42 exact-request baseline development reuses, for a projected cumulative 606 calls. No candidate 4 result or acceptance is recorded in this preparation entry.
- Measurement correction: The false-covered hard gate applies to individual repetitions as well as ensembles. Candidate 3's `e10` repetition 3 therefore makes this gate fail; immutable corrected summary `output/candidate03/summary-1796629699401.json` preserves the correction. Earlier Result 3 accurately describes the original summary but is superseded on this gate by the corrected report. No model generation or label was changed by this scoring correction.

### 2026-12-07T07:56:01Z: Later commit provenance and final execution boundary

- Iteration 3 commit: `2d3cd7eb5590bd6aba18a2b2f754734c98b537c4`, verified in Git.
- Main runtime commit: `570ca0afe463b5ed107ed7ec2415862e83180694`, verified in Git. This commit follows candidate 4's freeze and does not overwrite the manifest's source revision or snapshot hashes.
- Final execution position: 606 API calls, four failed candidates, all original and replacement holdout evidence preserved. The last authorized model comparison is complete; independent final review remains pending. Available budget headroom is not authorization for additional calls.

## Next Research Directions

### Direction 1: Can contract validity be repaired while retaining the classification improvement?

- Motivating evidence: Four candidate outputs remain invalid after one contract repair, while whole-point classification gates pass.
- Factor to change: The smallest justified prompt or contract-handling correction identified by diagnosis and independent refinement audit.
- Factors to hold constant: Adopted learning policy, target meanings, provider settings, three repetitions, label provenance, and declared gates.
- Evaluation: Freeze the revised candidate; rerun affected development checks and required comparable acceptance suite within the remaining budget. If holdout feedback informs tuning, preserve the exposed cases and author independent replacement holdouts.
- Priority: High, because validity currently blocks acceptance.
