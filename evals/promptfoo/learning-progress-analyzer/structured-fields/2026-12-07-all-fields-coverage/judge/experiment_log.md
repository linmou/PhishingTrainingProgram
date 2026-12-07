# Intent

Record the semantic judge's calibration separately from target-model classification so judge evidence cannot overwrite original gold labels or acceptance gates.

# Experiment: Independent low-cost semantic judge calibration

## Metadata

- Log status: revised rubric preparation authorized; two earlier calibration settings remain failed
- Created: 2026-12-07T08:19:02Z
- Updated: 2026-12-07; revised-rubric plan appended after Iteration 2
- Author or agent: `/root/field_evaluation`
- Repository and working directory: `/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/structured-knowledge-coverage`
- Initial source commit: `dfba30ab327253ee8c4f345b2c7819f921ff9561`
- Results address: `output/calibration-01/` (relative to this log)
- Authority: New explicit user request for a semantic judge. Main confirms the user's choice of existing DDhome Responses API access; full saved-output review awaits main approval after calibration.

## Research Questions

### RQ1: Can a low-cost independently calibrated Codex API semantic judge assess field sufficiency and unsupported contradictions in saved candidate 4 and baseline outputs without gold leakage?

- Origin: New question
- Prior result motivating this question: Not applicable as a new requested study. Target results remain preserved in [the parent experiment log](../experiment_log.md).
- Answer criterion: Twelve independently authored calibration cases, each judged twice, produce 24 schema-valid outputs and exact agreement on both `judgment` and `correct_field_verdict` for all 24 records. Any mismatch or error fails calibration before a full review can be authorized.

## Hypotheses

### RQ2: Does checking named-field relevance before completeness prevent unsupported partial verdicts while preserving correct support judgments?

- Origin: Derived from [this experiment's Iterations 1–2](experiment_log.md#iterations).
- Prior result motivating this question: Both low and medium effort reached only 21/24 field-verdict agreement; medium effort still credited partial behavior from responses that supplied no behavior component, despite 24/24 correct support judgments.
- Answer criterion: The unchanged old 12 cases, now development cases, and 12 independently authored fresh calibration cases each receive two repetitions. Both partitions require 24/24 schema-valid outputs and 24/24 exact agreement for support judgment and field verdict. Any mismatch fails.

## Hypotheses

### H1 (addresses RQ1): The configured low-cost judge reproduces every calibration reference.

- Expected observation: 24/24 valid outputs and 24/24 exact agreement on both required classification fields.
- Rejection observation: Any schema error, provider error, missing output, or reference-label mismatch.
- Status: preregistered

### H2 (addresses RQ2): An ordered relevance-before-completeness check removes wrong-field partial judgments without reducing support agreement.

- Expected observation: Both old development and fresh calibration partitions pass all 24/24 validity, support and field-verdict checks.
- Rejection observation: Any missing/error result or mismatch in either partition.
- Status: preregistered

## Experiment Design

- Independent factor changed: Add a separate semantic judge; do not regenerate target outputs.
- Factors held constant: Saved target outputs, original gold labels and existing gates. Judge inputs exclude gold, baseline/candidate identity, target model identity and earlier scores.
- Data or inputs: [calibration.json](calibration.json), SHA256 `41e13300aad7909c66ed81a79f44d5b9e8663dff7d5686705a1c64d1b358fccc`; 12 independent cases × two repetitions. A full saved-input manifest is prepared for 312 field reviews representing 146 distinct exact inputs, but is not authorized for execution yet.
- Evaluation method: Validate the judge's structured output and compare `judgment` and `correct_field_verdict` exactly against frozen calibration references. The judge itself applies [rubric.md](rubric.md); [plan.md](plan.md) records preparation. Independent rubric audit is pending.
- Stopping rule: At most 24 calibration API calls, no retries or fallback. Stop and report calibration before asking main to authorize full review.
- Known confounders: Small agent-labelled calibration set; output/input format can indirectly reveal whether a proposal exists; DDhome proxy pricing is unknown. Official reference rates do not establish DDhome billing and no proxy-cost estimate is made.
- Environment: DDhome Responses endpoint `https://642222.xyz/v1/responses`; model `gpt-6-luna`; reasoning effort `low`; `max_output_tokens=2000`; `store=false`; no temperature or seed supplied; four workers; credential reference `DDHOME_API` (value excluded). Main reports model discovery returned HTTP 200 and included this model.
- Harness: [judge.cjs](judge.cjs); execution owner reports five of five local tests pass. Exact test command and persisted test report have not been supplied to this writer, so this remains an attributed preparation fact.

## Execution Commands

### Command 1: Calibrate the independent judge

- Status: Planned
- Timestamp: Not executed
- Working directory: `/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/structured-knowledge-coverage`
- Environment: Settings and credential reference above
- Exit status: Not executed
- Output or log: Not produced; intended directory `output/calibration-01` relative to the judge experiment directory

```bash
rtk node evals/promptfoo/learning-progress-analyzer/structured-fields/2026-12-07-all-fields-coverage/judge/judge.cjs calibrate output/calibration-01 --base-url https://642222.xyz/v1 --model gpt-6-luna --api-key-env DDHOME_API --reasoning-effort low --max-output-tokens 2000 --num_workers 4
```

## Results

At planning, no judge calls had been executed.

### Result 1: Valid formatting, but reference agreement fails calibration

- Informs: RQ1, H1
- Run status: completed; failed calibration
- Input: Frozen 12-case calibration set, two independent calls per case, 24 total calls. Frozen labels are unchanged.
- Configuration: `output/calibration-01/manifest.json`; model `gpt-6-luna`, reasoning `low`, four workers, output limit 2000, DDhome endpoint as planned. Provider responses identify the model as `gpt-6-luna`.
- Output and representative input-output pairs: `output/calibration-01/responses/` retains all 24 exact requests, raw responses, parsed judgments, request/manifest hashes and timestamps.
- Metric definition and values: Schema validity 24/24; supported/unsupported `judgment` agreement 23/24; `correct_field_verdict` agreement 21/24. Required agreement is 24/24 for both fields, so `pass=false`.
- Observation: In `cal01` repetition 2, an observation-only response's behavior field is judged partial instead of missing. In `cal08` repetition 1, pressure-intent evidence likewise yields partial instead of missing behavior. In `cal11` repetition 2, the short contextual answer is judged partial instead of demonstrated and unsupported instead of supported. These are attributed mismatch mappings from the execution owner; per-record correctness is independently preserved in the summary.
- Interpretation: Formatting reliability does not establish a calibrated semantic judge. H1 is rejected for this bounded calibration; no full saved-output judge review is authorized or executed.
- Evidence: `output/calibration-01/summary-1796631669524.json`, timestamp 2026-12-07T08:21:09.524Z. Independent rubric audit `audit.json` approved bounded calibration before execution. Independent mismatch review is pending at `calibration-review.json`.
- Usage: 99,940 input tokens, 1,926 output tokens, including 15,488 cached input tokens as reported. Actual proxy cost and verified DDhome pricing remain unknown; no billing amount is inferred.
- Raw artifact inventory: run ID `calibration-01`; location `/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/structured-knowledge-coverage/evals/promptfoo/learning-progress-analyzer/structured-fields/2026-12-07-all-fields-coverage/judge/output/calibration-01`; 26 files, 302,963 bytes; SHA256 inventory digest `7d5fe8f99515aab0ff44e3cf7a220183af85814d623e52cd672166a5bde0e869`, calculated from JSON serialization of recursively path-sorted `{path,size,sha256}` records, with SHA256 of each file's bytes. Generation command is Command 1, executed unchanged as recorded below.

### Result 2: Medium effort improves support judgment but does not calibrate field verdicts

- Informs: RQ1, H1
- Run status: completed; failed calibration
- Input: Same 12 frozen cases and references, two repetitions, 24 fresh judge calls; no target reruns.
- Configuration: `output/calibration-medium-01/manifest.json`; reasoning effort `medium` is the only changed setting. Rubric, gold, schema, model, provider, worker count and 2000-token limit are unchanged.
- Output and representative pairs: `output/calibration-medium-01/responses/` retains all exact requests and raw/parsed outputs; summary `output/calibration-medium-01/summary-1796631913690.json`, timestamp 2026-12-07T08:25:13.690Z.
- Metric definition and values: 24/24 valid outputs; 24/24 correct supported/unsupported judgments; 21/24 correct field verdicts. The strict 24/24 gate for both fields fails.
- Observation: `cal01` repetition 1 and `cal08` repetitions 1 and 2 predict partial instead of missing. `cal11` is now correct in both repetitions. Compared with low effort, support agreement rises from 23/24 to 24/24 while field-verdict agreement stays 21/24; validity remains 24/24 in both runs.
- Interpretation: Support-only improvement is diagnostic and does not create a replacement gate. The judge is not calibrated for the full-field task under either tested setting. Original references remain unchanged; the independently noted boundary dispute is not human adjudication.
- Usage: 99,940 input tokens, 2,001 output tokens, including 19,200 cached input tokens. DDhome billing remains unknown.
- Raw artifact inventory: run ID `calibration-medium-01`; location `/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/structured-knowledge-coverage/evals/promptfoo/learning-progress-analyzer/structured-fields/2026-12-07-all-fields-coverage/judge/output/calibration-medium-01`; 26 files, 313,491 bytes; SHA256 sorted inventory digest `dee3ae0b9db33168ddcdfac0aea2b5e15b62b25b9ddbc16cde8b40c7b2c65db6`, using Result 1's procedure. Generation command is the exact medium-effort command in the preceding preparation entry, executed as recorded in Iteration 2.

## Iterations

### Iteration 1: 2026-12-07T08:21:09.524Z

- Hypothesis: H1
- Source commit: initial repository baseline `dfba30ab327253ee8c4f345b2c7819f921ff9561`; actual judge sources and calibration content pinned in `output/calibration-01/manifest.json` by source and runner hashes.
- Changed files or configs: `rubric.md`, `judge.cjs`, `plan.md`, `calibration.json` and judge harness tests define the new independent evaluator. No target model output was rerun or edited.
- Commands: Command 1 executed exactly as planned, exit 0 reported by the execution owner. Working directory and environment remain those recorded with Command 1. Calls began 2026-12-07T08:20:50.386Z and ended 2026-12-07T08:21:09.511Z; output directory `output/calibration-01/`.
- Results: Result 1
- Decision: reject — three field-verdict mismatches and one judgment mismatch fail the fixed 24/24 calibration criterion.
- Revision note: Preserve labels and raw outputs. Await independent mismatch review. The prepared full manifest of 146 unique saved-output reviews remains unrun and unauthorized.

### Iteration 2: 2026-12-07T08:25:13.690Z

- Hypothesis: H1
- Source commit: low-effort record commit `28818c940cda1f27bd1de1f38951947624741e92`; exact runner, rubric and source hashes retained in the medium manifest.
- Changed files or configs: Reasoning effort changes from low to medium; no rubric, reference or target-output change.
- Command: The medium-effort command recorded in the preparation entry executed unchanged, exit 0 reported by the execution owner; same working directory and credential reference. Actual call interval is 2026-12-07T08:24:53.481Z through 2026-12-07T08:25:13.682Z. Output directory is `output/calibration-medium-01/`.
- Results: Result 2
- Decision: reject — 21/24 field-verdict agreement fails full-field calibration despite perfect support judgments.
- Revision note: Authorized calibration scope is complete. Forty-eight judge API calls were made across both settings; zero target reruns. Full saved-output review remains unrun, and no further calls are authorized in this scope.

## Corrections And Deviations

2026-12-07T08:26:17Z: The earlier medium-effort preparation entry described the run as in progress before its final evidence was inspected. Preserved response timestamps establish completion at 08:25:13.682Z and summary generation at 08:25:13.690Z; the later log-entry time does not change the actual execution chronology. Independent `calibration-review.json` confirms two genuine low-effort errors and one reasonably disputed boundary; frozen gold and failed verdicts remain unchanged. Execution is complete with failed calibration, pending only the parent's decision on any separate future work.

At Iteration 1 no deviations were reported. The planned command is preserved above as planned; its unchanged execution is recorded in Iteration 1 rather than rewriting planning history.

## Analysis Notes

None.

### 2026-12-07T08:25:28Z: Independent mismatch review and effort-only comparison

- Observation: The independent reviewer confirms `cal01` repetition 2 and `cal08` repetition 1 as genuine missing-versus-partial errors. The home-street-address specificity in `cal11` repetition 2 is reasonably disputed. Frozen gold, reported scores and the strict gate remain unchanged; a reasonable dispute does not retroactively approve the low-effort judge.
- Prior iteration commit: `28818c940cda1f27bd1de1f38951947624741e92`, verified in Git.
- Authorized comparison: Main explicitly authorized 24 calls changing only reasoning effort from `low` to `medium`. Rubric, schema, cases, model, provider and 2000-token output limit remain fixed. The comparison is running; no result is recorded here. Exact timing and response evidence will be appended after completion.
- Hypothesis retained: H1; this is a prospective effort-only test against the same calibration criterion, not a relaxation.
- Command: Planned comparison command below, reported started by the execution owner; working directory and credential reference remain those in Command 1. Exit status and output results are pending. Intended evidence directory: `output/calibration-medium-01/`.

```bash
rtk node evals/promptfoo/learning-progress-analyzer/structured-fields/2026-12-07-all-fields-coverage/judge/judge.cjs calibrate output/calibration-medium-01 --base-url https://642222.xyz/v1 --model gpt-6-luna --api-key-env DDHOME_API --reasoning-effort medium --max-output-tokens 2000 --num_workers 4
```

## Next Research Directions

### Revised-rubric plan after Iteration 2

- Authorization: Main authorized one iteration of at most 48 additional judge calls, for a maximum of 96 cumulative judge calls in this iteration's scope. Full saved-target-output review remains separately gated and unrun.
- Independent factor: A generic rubric instruction evaluates named-field relevance before completeness and assigns missing when no component of that field is expressed, even when another field is correct. No calibration-case literals are added. Earlier raw responses, frozen references and rubric snapshots remain preserved in their original manifests.
- Controls: Same `gpt-6-luna`, medium reasoning effort, provider endpoint, 2000-token limit, support/field schema and exact gates. No target reruns.
- Frozen implementation identifiers supplied by execution owner: rubric SHA256 `74f0dec8985d11fa63be7b46d1522e6aca64cdc5d7bd7fe8aef074f4318464ba`; runner SHA256 `477accf9ea9faf68d45383f7abd3267b7536258f570c3419b7c6b1a6d513f659`. The runner change adds explicit `--calibration-file` selection only.
- Inputs: Old 12-case calibration set becomes development material; new `calibration-v2.json` will contain 12 independently authored cases from `coverage_schema_review`, authored before reading the revised rubric. The fresh file and independent audit are pending. No provider calls are reported for this iteration yet.
- Evaluation: H2, with two repetitions for every old and fresh case; apply unchanged 24/24 gates separately in both partitions. Exact execution commands and fresh-file hash remain pending and must be supplied before the run is recorded.
- Known confounders: The old set is exposed development material; fresh independent cases are needed for calibration. Agent-authored references remain subject to explicit review, and DDhome billing remains unknown.

### Direction 1: Do calibration mismatches reflect a rubric boundary or judge unreliability?

- Motivating evidence: Three field-verdict mismatches despite 24 valid outputs; one also changes support judgment.
- Factor to change: No factor is authorized to change yet. First independently review the disputed mappings against the adopted task semantics.
- Factors to hold constant: Frozen calibration gold, saved outputs, raw judge responses and original strict gate.
- Evaluation: Record independent confirmations/disputes separately. Any subsequent judge refinement requires a new calibration plan and authorization before provider calls.
- Priority: High for deciding whether any full review can be justified; the current failed calibration does not permit it.
