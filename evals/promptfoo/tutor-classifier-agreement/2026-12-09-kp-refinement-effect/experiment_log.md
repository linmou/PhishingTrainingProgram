# Intent

Record a controlled comparison of original and refined knowledge points (KPs), with enough provenance to interpret and reproduce the results.

# Experiment: Current KP refinement effect

## Metadata

- Log status: completed
- Created: 2026-12-09T21:25:21Z
- Updated: 2026-12-09T21:34:10Z
- Author or agent: Codex
- Repository: PhishingTrainingProgram
- Initial source commit: `fdce419962363b1dae9090b7e6701db9ce0ee6cc`
- Working directory: `/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/kp-refinement-effect`
- Results address: [results.json](results.json), with [readable results](results.html) and [raw evidence manifest](evidence-manifest.json)

## Research Questions

### RQ1: Does the current refined KP inventory improve final majority classification compared with original KPs under the identical candidate08 prompt?

- Origin: New question
- Prior result motivating this question: Not applicable
- Answer criterion: Compare both inventories on all 21 available production-derived turns across seven scenarios, using version-appropriate references and reporting final event accuracy, macro-F1, false and missed Covered outcomes, and errors.

## Hypotheses

### H1 (addresses RQ1): Refined KPs improve own-reference final event accuracy and macro-F1.

- Expected observation: Both accuracy and macro-F1 are higher for refined KPs than original KPs.
- Rejection observation: Either metric is equal or lower for refined KPs.
- Status: preregistered

## Experiment Design

- Independent factor changed: Original versus current refined KP inventory. Evaluation references correspond to each inventory's requirements; reference changes are recorded because some revisions alter requirements as well as wording.
- Factors held constant: All 21 learner turns, full histories, room identities, seven scenarios, pending initial state, candidate08 prompt snapshot (`sha256:2ba3b0cf88c7a0726ec06ec83d8ed3761102f4b04cc678fd11d0e075e826d976`), qwen3.8-flash, temperature 0, maximum 2400 tokens, thinking disabled, JSON format, production three-vote handler and reducer, and one repetition per arm.
- Data or inputs: All 21 cases from `../2026-12-07-progress-alignment-repair/raw/model-01/frozen.json` in the `tutor-progress-prompt-repair` worktree; original catalog `tutor-system/src/services/detectionTemplates.ts`; refined catalog `../2026-12-07-kp-overlap-cooperation/KNOWLEDGE-POINT-REVISIONS.json`. Exact frozen inputs and hashes will be recorded before target dispatch.
- Evaluation method: Reuse existing materials and version-appropriate labels. Evaluate final majority outcomes using event accuracy, macro-F1 over no_event/initial_signal/demonstrated_understanding, false Covered, missed Covered, and errors. Keep errors in denominators. Individual vote errors are diagnostics only. No additional judge calibration or prompt tuning.
- Stopping rule: One repetition for each of 21 cases in both arms: 42 completed jobs, 126 initial provider requests, bounded format repairs with an overall cap of 252 provider calls; concurrency limit 100.
- Known confounders: Requirement changes can change the meaning and difficulty of the reference target. This curated diagnostic set does not estimate real-world prevalence. A single repetition is not release acceptance. Classification quality does not establish learner learning outcomes. Candidate08 is not the deployed production prompt. The user's speed constraint concerns review and calibration overhead, not reducing dataset coverage.

## Execution Commands

### Command 0: Verify paired replay plumbing before target calls

- Status: Executed
- Timestamp: Before 2026-12-09T21:28:17Z; exact start time unavailable in the supplied execution record. Recovery: inspect the originating test tool invocation if exact timing is needed.
- Working directory: `/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/kp-refinement-effect`
- Environment: Node.js v22.12.0; existing `tutor-system/node_modules`; mocked provider transport, no semantic-accuracy claim.
- Exit status: 0; all three tests passed.
- Output or log: TAP output observed in the execution tool; retained validation record in [README.md](README.md), with test source [replay.test.cjs](replay.test.cjs).

```bash
rtk proxy node --test evals/promptfoo/tutor-classifier-agreement/2026-12-09-kp-refinement-effect/replay.test.cjs
```

### Command 1: Run both KP settings on the complete fixed diagnostic set

- Status: Executed
- Timestamp: 2026-12-09T21:28:17.252Z to 2026-12-09T21:28:41.901Z
- Working directory: `/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/kp-refinement-effect`
- Environment: Node.js v22.12.0; configured `tutor-system/.env`; secrets excluded from this record.
- Exit status: 0; 42 job receipts, including retained failed evaluations.
- Output or log: `raw/run-01/report.json` and associated original/refined receipts.

```bash
rtk proxy node evals/promptfoo/tutor-classifier-agreement/2026-12-09-kp-refinement-effect/replay.cjs run --frozen evals/promptfoo/tutor-classifier-agreement/2026-12-09-kp-refinement-effect/raw/run-01/frozen.json --num-workers 100
```

### Command 2: Rerun the complete paired set at reduced concurrency

- Status: Modified during execution
- Timestamp: 2026-12-09T21:29:53.237Z to 2026-12-09T21:31:13.393Z
- Working directory: `/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/kp-refinement-effect`
- Environment: Node.js v22.12.0; configured `tutor-system/.env`; all scientific settings and inputs unchanged.
- Exit status: 0; 42 job receipts, including retained failed evaluations.
- Output or log: `raw/run-02/report.json` and all 42 associated receipts.
- Planned command: Command 1 above, using `raw/run-01/frozen.json` and `--num-workers 100`.
- Reason for change: After 13 HTTP 429 evaluations in the first pass, reduce concurrency to 6 and use a fresh full paired pass, preserving the initial evidence. This modified execution was recorded as planned before dispatch.

```bash
rtk proxy node evals/promptfoo/tutor-classifier-agreement/2026-12-09-kp-refinement-effect/replay.cjs run --frozen evals/promptfoo/tutor-classifier-agreement/2026-12-09-kp-refinement-effect/raw/run-02/frozen.json --num-workers 6
```

### Command 3: Score the complete primary pass

- Status: Executed
- Timestamp: Report generated at 2026-12-09T21:31:49.905Z; exact command start unavailable, recoverable from the originating tool invocation.
- Working directory: `/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/kp-refinement-effect`
- Environment: Node.js v22.12.0; configured `tutor-system/.env`; no new provider calls.
- Exit status: 0
- Output or log: `raw/run-02/report.json`, `raw/run-02/report-console.json`.

```bash
rtk proxy node evals/promptfoo/tutor-classifier-agreement/2026-12-09-kp-refinement-effect/replay.cjs report --frozen evals/promptfoo/tutor-classifier-agreement/2026-12-09-kp-refinement-effect/raw/run-02/frozen.json --out evals/promptfoo/tutor-classifier-agreement/2026-12-09-kp-refinement-effect/raw/run-02/report.json > evals/promptfoo/tutor-classifier-agreement/2026-12-09-kp-refinement-effect/raw/run-02/report-console.json
```

### Command 4: Build compact results, readable report, and evidence manifest

- Status: Executed
- Timestamp: Outputs generated at 2026-12-09T21:33:41.982Z; exact command start unavailable, recoverable from the originating tool invocation.
- Working directory: `/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/kp-refinement-effect`
- Environment: Node.js v22.12.0; existing local artifacts; no new provider calls.
- Exit status: 0
- Output or log: `results.json`, `results.html`, `evidence-manifest.json`, and `raw/evidence-files.json`.

```bash
rtk proxy node evals/promptfoo/tutor-classifier-agreement/2026-12-09-kp-refinement-effect/build-report.cjs
```

## Results

### Result 1: Full rate-controlled paired comparison

- Informs: RQ1 and H1
- Run status: completed; model output failures retained.
- Input: All 21 production-derived turns in seven scenarios, full histories and inventories, 33 distinct scenario targets, 98 scored decisions per arm; `raw/run-02/frozen.json`, fingerprint `1b186fd6147796fbe70c69a694cd822da743d04816fe6d1d483e390e45283e94`.
- Configuration: Candidate08 prompt SHA-256 `2ba3b0cf88c7a0726ec06ec83d8ed3761102f4b04cc678fd11d0e075e826d976`; identical qwen3.8-flash settings, three votes, one repetition; provider concurrency 6; cap 252 calls.
- Output: 42/42 receipts, 128 real provider calls, 0 missing receipts, 0 dispatch-uncertain calls, no HTTP 429 responses. One original-arm truncated output and one refined-arm invalid output occurred on `cyber-report-and-support`. Each failed job contributes five point errors to its arm's 98-decision denominator.
- Metric definition: Final-event accuracy is correct majority outcomes divided by all expected point decisions, including failures. Macro-F1 averages no_event, initial_signal, and demonstrated_understanding F1. False Covered counts final complete credit without reference complete credit; missed Covered counts reference complete credit absent from the final result, including errors.
- Metric values: Original 85/98 (86.7%) versus refined 88/98 (89.8%): +3.0612 percentage points. Macro-F1 0.7921017 versus 0.8035182: +0.0114166. False Covered 1 versus 3; missed Covered 2 versus 3; point errors 5 versus 5. Strict unchanged-requirement/reference subset: 33/36 versus 32/36. Broader unchanged-reference subset: 81/92 versus 85/92. Six references change with requirements; on those six, original gets four correct and refined three correct.
- Observation: Refined KPs improve the two preregistered aggregate metrics numerically, but complete-credit errors increase and the strict comparable subset declines by one correct decision.
- Interpretation: Mixed evidence. H1's narrow aggregate-score prediction is numerically met in this diagnostic run, but a clear overall KP benefit is not established. Changed requirements and one repetition limit causal interpretation; these are classifier results, not demonstrated student learning gains.
- Evidence path: `results.json`, `raw/run-02/report.json`, `LABEL-NOTES.md`, and all 42 receipts beneath `raw/run-02/original/` and `raw/run-02/refined/`.
- Representative input-output pairs: `raw/run-02/original/cyber-calm-objection.json` and `raw/run-02/refined/cyber-calm-objection.json`; each receipt preserves its input, provider IO, final events, and identity checks.

### Result 2: Retained rate-limited pilot

- Informs: RQ1 execution validity; unsuitable as the primary KP-effect estimate.
- Run status: completed with retained provider/model failures.
- Input: The same 21 paired cases; `raw/run-01/frozen.json`, fingerprint `ceca6603b260d63664f2e0f76fb72da1b5efaad8a2dd20d3a171304c017d4c7b`.
- Configuration: Same scientific settings as Result 1; concurrency 100.
- Output: 42 receipts, 127 real provider calls; 13 HTTP 429 jobs and one invalid-output job.
- Metric definition and value: Same final-event accuracy, failures included: original 51/98 and refined 64/98.
- Observation: Substantial execution failures affect the apparent difference.
- Interpretation: Do not infer KP benefit from this pass. It motivated the full rate-controlled rerun, not selective replacement of failed jobs.
- Evidence path and representative pairs: `raw/run-01/report.json` and original/refined receipts under `raw/run-01/`.

### Result 3: Verification and retained evidence

- Informs: RQ1 evaluation integrity and reader access.
- Run status: completed.
- Input/configuration: `replay.test.cjs` with mocked transport for plumbing; local generated results and glossary for browser verification.
- Output: All three plumbing tests passed before target calls. Browser inspection observed 86.7% to 89.8% results cards, 33/36 to 32/36 strict subset, 42/42 receipts, seven scenario rows, and a 14-entry glossary, with no horizontal overflow. Screenshot visually inspected.
- Metric definition and value: Plumbing checks verify paired full coverage, rejection of history/label drift, reference isolation, production handler/reducer execution, three votes, identical settings, own-reference scoring, and error/missing denominators. These tests do not measure semantic classification accuracy; Result 1 does. No Python source was modified, so mypy does not apply.
- Observation/interpretation: The requested comparison ran on the complete existing curated diagnostic sample, using existing materials without additional calibration or model experiments beyond the operational rerun. Structured component judgments were not added. No deployment occurred.
- Evidence path: `replay.test.cjs`, `README.md`, `results.html`, `glossary.html`, and `evidence-manifest.json`.

### Evidence retention manifest

- Canonical manifest: [evidence-manifest.json](evidence-manifest.json); per-file manifest `raw/evidence-files.json`.
- Location: `/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/kp-refinement-effect/evals/promptfoo/tutor-classifier-agreement/2026-12-09-kp-refinement-effect/raw`.
- Content hash: SHA-256 `039a7678a3d5f25c28d755ebc061fabda265eee032ea5e0dca870bfeac5d7f90`.
- Run IDs: `run-01`, `run-02`.
- File count: 603; size: 37,686,116 bytes.
- Generation command: Command 4 above.
- Provider usage: 255 total calls across both passes, within the revised maximum 379. Primary pass: 497,680 prompt tokens + 32,649 completion tokens = 530,329 tokens. Pilot: 436,403 prompt tokens + 26,642 completion tokens = 463,045 tokens. Combined: 993,374 tokens.
- Raw sensitive evidence is retained locally and excluded from Git; compact provenance and reports are tracked.

## Iterations

### Iteration 1: 2026-12-09T21:34:10Z

- Hypothesis: H1, addresses RQ1.
- Source commit: Execution worktree baseline `fdce419962363b1dae9090b7e6701db9ce0ee6cc`, with the experiment's new files uncommitted during execution. Frozen prompt source experiment baseline `8c3ff10028f0b1212627e36bf1dc1660a95a2c0d` is distinct from this execution baseline.
- Files/configs changed: `replay.cjs` adds the original/refined paired adapter while reusing the real handler; `replay.test.cjs` verifies plumbing without semantic wording assertions; `LABEL-NOTES.md` records version-specific references and the strict subset; `build-report.cjs`, `results.html`, `results.json`, and `glossary.html` expose results and terms. Scientific input factor: KP inventories; evaluation reference differences explicitly recorded. Operational factor: provider concurrency reduced after rate limits.
- Commands: Commands 0–4 above. All recorded execution outcomes passed at the process level; provider/model failures remain in Results 1 and 2.
- Results: Results 1–3, with retained evidence manifest above.
- Decision: inconclusive.
- Decision reason: Aggregate accuracy rises 85/98 to 88/98 and macro-F1 rises 0.7921 to 0.8035, satisfying H1's narrow numerical prediction in this run. However, false Covered rises 1 to 3, missed Covered rises 2 to 3, and unchanged requirements/reference performance falls 33/36 to 32/36. Six references differ with requirements. The evidence does not establish a clear overall benefit from refined KPs.
- Revision note: No prompt, label, judge, or scientific-setting tuning after viewing results. One complete operational rerun at lower concurrency; no third pass or extra calibration.

## Corrections And Deviations

### 2026-12-09T21:29:30Z: Provider rate-limit correction

The initial pass completed all 42 jobs and retained every receipt, but 13 jobs contained HTTP 429 responses. Run a new independent `raw/run-02` freeze with the same 21 paired inputs, prompt, model settings, reference labels, and 252-call per-run cap. Reduce provider concurrency from 100 to 6 and rerun all 42 jobs. Preserve the initial pass separately rather than selectively replacing failed jobs.

The revised total budget is 127 calls already used plus at most 252 additional calls: 379 total. With no additional repairs, expected total use is 253 calls. The primary interpretation will use the complete new rate-controlled pass, retaining errors in denominators. This is an operational correction to concurrency and total budget, not a KP or prompt change.

The former results address, `Not produced`, described the plan before execution; the initial results address is now `raw/run-01/report.json`. The canonical address will be updated when the second pass and final evidence manifest exist.

## Analysis Notes

### 2026-12-09T21:29:30Z: Initial pass is insufficient for a KP-benefit conclusion

- Observation: The first pass completed at 2026-12-09T21:28:58Z, used 127 provider calls, and produced all 42 receipts. Its frozen fingerprint is `ceca6603b260d63664f2e0f76fb72da1b5efaad8a2dd20d3a171304c017d4c7b`. Initial own-reference final event accuracy was 51/98 for original KPs and 64/98 for refined KPs. Seven original-arm jobs and six refined-arm jobs contained HTTP 429 responses. The original-arm `itunes-verification-intent` job also had `AI_OUTPUT_INVALID`.
- Interpretation: The rate-limited pass does not establish a KP benefit. A fresh full paired pass at reduced concurrency is needed to distinguish KP effects from execution failures. Initial errors and outputs remain available for audit.
- Evidence: `raw/run-01/report.json` and its associated receipts. Exact executed-command metadata will be supplied in the iteration entry; Command 1 remains recorded above as its original planned record until that metadata is available.

## Next Research Directions

Not supplied. The current result and paired outcomes are available for the user's next decision.

## Final Provenance Notes

### 2026-12-09T21:34:10Z: Execution and address corrections

- The initial dated analysis recorded 2026-12-09T21:28:58Z as first-pass completion. The retained execution artifacts give the more precise provider-run interval 2026-12-09T21:28:17.252Z to 2026-12-09T21:28:41.901Z; use that interval for run duration. The earlier analysis is preserved above.
- Before the successful pilot, an invocation failed before dispatch because the isolated worktree lacked the expected configured `.env` link. It exited 1 and made no provider calls; linking the existing configured environment resolved setup. Exact failed-invocation time and standalone output path are unavailable in the supplied record; recover them from the originating tool transcript if needed.
- Canonical results moved from the initial `raw/run-01/report.json` to the combined `results.json` and linked evidence manifest. The pilot remains retained at its original address.
- Primary run interval: 2026-12-09T21:29:53.237Z to 2026-12-09T21:31:13.393Z, approximately 80 seconds. Final iteration commit is not yet known and will be reported after the caller commits the completed record.
