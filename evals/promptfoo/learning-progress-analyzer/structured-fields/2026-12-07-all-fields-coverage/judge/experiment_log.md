# Intent

Record the semantic judge's calibration separately from target-model classification so judge evidence cannot overwrite original gold labels or acceptance gates.

# Experiment: Independent low-cost semantic judge calibration

## Metadata

- Log status: calibration complete; calibration gate failed; independent mismatch review pending
- Created: 2026-12-07T08:19:02Z
- Updated: 2026-12-07T08:22:28Z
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

### H1 (addresses RQ1): The configured low-cost judge reproduces every calibration reference.

- Expected observation: 24/24 valid outputs and 24/24 exact agreement on both required classification fields.
- Rejection observation: Any schema error, provider error, missing output, or reference-label mismatch.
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

## Iterations

### Iteration 1: 2026-12-07T08:21:09.524Z

- Hypothesis: H1
- Source commit: initial repository baseline `dfba30ab327253ee8c4f345b2c7819f921ff9561`; actual judge sources and calibration content pinned in `output/calibration-01/manifest.json` by source and runner hashes.
- Changed files or configs: `rubric.md`, `judge.cjs`, `plan.md`, `calibration.json` and judge harness tests define the new independent evaluator. No target model output was rerun or edited.
- Commands: Command 1 executed exactly as planned, exit 0 reported by the execution owner. Working directory and environment remain those recorded with Command 1. Calls began 2026-12-07T08:20:50.386Z and ended 2026-12-07T08:21:09.511Z; output directory `output/calibration-01/`.
- Results: Result 1
- Decision: reject — three field-verdict mismatches and one judgment mismatch fail the fixed 24/24 calibration criterion.
- Revision note: Preserve labels and raw outputs. Await independent mismatch review. The prepared full manifest of 146 unique saved-output reviews remains unrun and unauthorized.

## Corrections And Deviations

None. The planned command is preserved above as planned; its unchanged execution is recorded in Iteration 1 rather than rewriting planning history.

## Analysis Notes

None.

## Next Research Directions

### Direction 1: Do calibration mismatches reflect a rubric boundary or judge unreliability?

- Motivating evidence: Three field-verdict mismatches despite 24 valid outputs; one also changes support judgment.
- Factor to change: No factor is authorized to change yet. First independently review the disputed mappings against the adopted task semantics.
- Factors to hold constant: Frozen calibration gold, saved outputs, raw judge responses and original strict gate.
- Evaluation: Record independent confirmations/disputes separately. Any subsequent judge refinement requires a new calibration plan and authorization before provider calls.
- Priority: High for deciding whether any full review can be justified; the current failed calibration does not permit it.
