# Intent

Record authorized prompt refinement, case-level regression checks, and complete input/output evidence for each candidate.

# Experiment: Prompt-only coverage refinement with case-level non-regression

## Metadata

- Log status: running (Candidate 02 diagnostic complete and rejected; next candidate pending)
- Created: 2026-12-07T20:27:55Z
- Updated: 2026-12-07T20:32:50Z
- Author or agent: Codex experiment runner; experiment-log-writer maintains this log.
- Repository: `/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/classifier-covered-prompt`
- Initial source commit: `f4e6dd2ce7572e9bedcf6d4d24234522cbea958a`
- Working directory: `/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/classifier-covered-prompt`
- Results address: `output/prompt-only-refinement-20261207/candidate-02-diagnostic/summary-1796675478318.json`
- Experiment directory: `evals/promptfoo/learning-progress-analyzer/prompt-only/2026-12-07-refinement/`
- Raw evidence location: `output/prompt-only-refinement-20261207/candidate-02-diagnostic/`, relative to the working directory above.

## Research Questions

### RQ1: Can iterative prompt-only refinement eliminate introduced case-level regressions and remaining false-covered outcomes while retaining coverage of complete learner evidence?

- Origin: Derived from [the previous prompt comparison](../2026-12-07-coverage/experiment_log.md).
- Prior result motivating this question: Candidate 1 failed acceptance: nine false-covered outcomes, 19 missed-covered outcomes, and 139/178 correct events versus baseline 141/178. Twelve cases changed from baseline-correct to candidate-incorrect. The user explicitly authorized continued refinement and requested no regression.
- Answer criterion: A candidate must pass every prior frozen gate and introduce zero case-level regressions among baseline-correct event, state, and route outcomes. Report each pass-to-fail case explicitly; aggregate improvement cannot offset it. Complete final validation uses the full prior scored set and independently authored replacement holdouts.

## Hypotheses

### H1 (addresses RQ1): A refined prompt passes all existing gates and introduces zero case-level regressions on previously baseline-correct outcomes.

- Expected observation: Zero false-covered outcomes; all prior acceptance gates pass; no previously baseline-correct event, resulting state, or route becomes incorrect; coverage of complete learner evidence satisfies the retained coverage and non-regression checks.
- Rejection observation: Any false-covered outcome, introduced case-level event/state/route regression, or failed prior gate.
- Status: preregistered

## Experiment Design

- Independent factor changed: Only the classifier prompt literal. The main agent owns prompt edits; each candidate is frozen before its API run. The runner adds a thin experiment adapter around the previous harness.
- Factors held constant: Actual current handler, three independent member judgments, existing majority rule and bounded format repair; `qwen3.5-flash`, temperature 0, `max_tokens` 2400, thinking disabled, JSON-object output; prior frozen inputs, labels, and baseline evidence. Preserve exact source/configuration/input hashes for each run.
- Data or inputs: Diagnostic union of all Candidate 1 baseline-correct regressions plus Candidate 1 false-covered and missed-covered cases. Final gate covers all 178 prior scored cases plus 16 independently authored replacement holdouts. Previously exposed holdouts become regression material. Exact diagnostic IDs and replacement-holdout freeze/hash are Unknown until the runner supplies the new manifest.
- Baseline reuse: Existing baseline outputs remain immutable and may be reused only where source, input, and configuration match. New independent holdouts receive fresh baseline and candidate calls.
- Evaluation method: Exact event/state/route comparisons, per-member and actual-handler outputs, confusion matrices, macro-F1, false-covered and missed-covered counts, controlled pairs, and a complete case-level pass-to-fail list. Report diagnostic and final validation separately. No aggregate masking of case regressions.
- Retained gates: All prior gates remain applicable, including zero false-covered outcomes; validity 1; controlled-pair correctness 1; event/state/route thresholds 0.8; individual macro-F1 at least 0.7; strict majority macro-F1 above 0.9; no-event recall at least 0.9; exact sequence checks; prior subgroup non-regression. New stricter gate: zero introduced case-level regressions on previously baseline-correct event, state, or route outcomes.
- Stopping rule: Stop a diagnostic candidate when it is not improving. The main agent authorizes each next candidate through a task message. Run full validation only for promising candidates. Persist under the user's explicit refinement request, without relaxing acceptance criteria. No numerical maximum iteration count was supplied.
- Known confounders: Provider nondeterminism despite temperature 0; historical exposure and adaptive development on diagnostic failures; possible overfitting from repeated prompt refinement; agent-authored reference labels pending human review where declared; reused baseline samples and dependent inventory rows. Replacement independent holdouts assess generalization only while their detailed evidence remains unexposed to the prompt author before final validation.

## Execution Commands

At initial planning, commands had not been supplied. The launch notification and completed command record below preserve subsequent provenance.

### Candidate 02 launch notification

The runner reported the following command launched after the candidate freeze. It is running; exact start, end, and exit status await its session record. This is a launch notification, not a completed execution claim.

```bash
rtk proxy sh -c 'node evals/promptfoo/learning-progress-analyzer/prompt-only/2026-12-07-refinement/refine.cjs run output/prompt-only-refinement-20261207/candidate-02-diagnostic --num_workers 4 > output/prompt-only-refinement-20261207/candidate-02-diagnostic/run.log 2>&1'
```

### Command 1: Candidate 02 diagnostic

- Status: Executed.
- Timestamp: 2026-12-07T20:30:46.874Z to 2026-12-07T20:31:17.977Z.
- Working directory: `/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/classifier-covered-prompt`.
- Environment: Node 25.9; credentials from `/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram/tutor-system/.env`; frozen Qwen endpoint and settings; four workers.
- Exit status: 0.
- Output or log: `output/prompt-only-refinement-20261207/candidate-02-diagnostic/run.log`; session `execution-1796675477977.json`; summary `summary-1796675478318.json`.

```bash
rtk proxy sh -c 'node evals/promptfoo/learning-progress-analyzer/prompt-only/2026-12-07-refinement/refine.cjs run output/prompt-only-refinement-20261207/candidate-02-diagnostic --num_workers 4 > output/prompt-only-refinement-20261207/candidate-02-diagnostic/run.log 2>&1'
```

## Results

### Result 1: Candidate 02 diagnostic fails H1

- Informs: RQ1/H1.
- Run status: completed diagnostic; full validation not run.
- Input: 59 scored target cases across 48 message jobs, expanded from the original failure/regression selection as described below. Matching original baseline results reused unchanged. Fresh replacement holdouts were not called.
- Configuration: Frozen Candidate 02 prompt file SHA256 `ee430233cbd53a48d585744a5a028e4c4fc88c3c0ebac0bf7467f6a7b9d20c9f`; final manifest object SHA256 `a86fb691207e6260066dce1a32fd74288cb4c925b92b9dd6902a600c489340be`; actual handler and model settings retained.
- Output: `output/prompt-only-refinement-20261207/candidate-02-diagnostic/summary-1796675478318.json`, exact-file SHA256 `15cbc15b3879899b7fa6db98077a6a2aef10ad18837603322b73a607a346d29a`.
- Metric and value: 48/48 handler records valid, 144 provider calls, no format repairs. Baseline → Candidate 02 correct events: 37/59 → 37/59; correct states: 37/59 → 38/59; correct routes: 55/59 → 53/59. False covered: 8 → 9. Missed covered: 12 → 9.
- Case-level regressions: Seven cases regress on at least one required metric: `E07`, `E11`, `N06`, `af86353_N19`, `af86353_NH07`, `inventory_REAL-9-KP4`, and `propagated_S05` (route-only). Event improvements reported for `af86353_N02`, `af86353_NH08`, `af86353_NH16`, `af86353_V04`, `inventory_REAL-8-KP3`, and `propagated_S04` do not offset those regressions.
- Observation: The candidate improves some missed coverage but retains the same event accuracy on this difficult diagnostic set, increases false coverage, worsens route accuracy, and violates the stricter case-level non-regression requirement.
- Interpretation: Reject Candidate 02. This diagnostic is insufficient for acceptance and already demonstrates H1 failure; new independent holdout calls are unnecessary for this candidate.
- Representative input/output pairs: Files under `candidate-02-diagnostic/generations/` retain full inputs, provider requests/responses, and handler outcomes. Inspect `candidate--focused_F03.json` (action substitutes for observation), `candidate--focused_F07.json` (official-app conjunct omitted), `candidate--FH06.json` (different learner credited), `candidate--focused_F14.json` (earlier own behavior ignored), `candidate--E07.json` (website reading equated with support contact), and `candidate--N06.json` (invented safety requirement).
- Evidence path: `output/prompt-only-refinement-20261207/candidate-02-diagnostic/generations/`; 48 files, 3,851,034 bytes. Collection SHA256 `a848b3fde06574c298c1d7f171096121c38eb1970c49d5ecf63475ffaabffebe`, calculated over `JSON.stringify` of filename-sorted `{path,size,sha256}` records. Run identifier: `candidate-02-diagnostic`; generation command: Command 1. Local location resolves against the working directory above.
- Limits: This is an intentionally selected difficult diagnostic subset and cannot estimate full-set or population accuracy. The exact candidate outputs remain preserved for later audit.

## Iterations

### Iteration 1: 2026-12-07T20:32:50Z

- Hypothesis: H1, addressing RQ1.
- Source commit: `f4e6dd2ce7572e9bedcf6d4d24234522cbea958a`, with the main agent's uncommitted Candidate 02 prompt and experiment files frozen by hash.
- Files or configs changed: `tutor-system/src/services/learningAnalysisPrompt.ts` (prompt literal only; owned by main agent); refinement `refine.cjs` (thin frozen comparison adapter), associated tests, `audit-candidate02.json`, manifests and this log. Exact source artifacts are recorded in the frozen manifest.
- Commands: Command 1.
- Results: Result 1.
- Decision: reject.
- Decision reason: Nine false-covered outcomes and seven case-level regression cases violate H1. No replacement holdouts were exposed through calls for this rejected diagnostic.
- Revision note: Main agent intends to refine Candidate 03 after preserving Candidate 02 in a commit. The runner does not modify classifier prompt semantics.

## Corrections And Deviations

- 2026-12-07T20:31:27Z: A pre-audit Candidate 02 freeze was superseded and retained before any API calls. The final diagnostic selection expands 32 original failure/regression IDs with their controlled-pair siblings, sequence predecessors and complete inventories, producing 59 target cases across 48 message jobs. This preserves meaningful pair, sequence and inventory evaluation. Expected initial candidate calls: 144. The matching baseline is reused unchanged.
- 2026-12-07T20:32:50Z: A subsequent adapter audit requested all-row validity checking and recomputation of saved scores. The runner will apply these measurement checks to future candidate freezes; Candidate 02's original frozen runner and outputs remain retained. This correction changes adapter validation, not the classifier prompt.

## Analysis Notes

- 2026-12-07T20:27:55Z: The user authorized iterative refinement after the previous candidate failed. This plan strengthens non-regression to individual baseline-correct outcomes while preserving prior gates. The prior experiment and its raw evidence remain unchanged.
- 2026-12-07T20:31:27Z: Candidate 02 prompt-file SHA256: `ee430233cbd53a48d585744a5a028e4c4fc88c3c0ebac0bf7467f6a7b9d20c9f`. The main agent's proposed mechanism is to determine actual required tasks first (single tasks remain sufficient; examples are not mandatory; no invented explanation requirement), then attribute and combine the learner's evidence, match distinct tasks, and select the event; concrete new-context transfer remains allowed. This is a pre-result rationale, not an observed effect. The prompt is an uncommitted main-agent change atop source commit `f4e6dd2ce7572e9bedcf6d4d24234522cbea958a`.
- 2026-12-07T20:31:27Z: Independent review of Candidate 02 is clear in `audit-candidate02.json`. The new `refine.cjs` delegates actual handler execution and scoring to the prior `compare.cjs`. Final manifest object SHA256: `a86fb691207e6260066dce1a32fd74288cb4c925b92b9dd6902a600c489340be`; exact-file-byte SHA256: `2f61ef059aebf6bb0a191ce685143c40f2818ebfc3f5cd86222b67c2da501984`. Model and handler settings match the original comparison. Final validation and replacement holdouts have not yet been run.
- 2026-12-07T20:32:50Z: Final Candidate 02 manifest creation timestamp is `2026-12-07T20:30:38.050Z`, read from its `created_at` field. The earlier launch-pending note is superseded by the completed Command 1 session record above.

## Next Research Directions

### Direction 1: Can the next candidate preserve distinct task evidence without adding requirements or losing earlier learner evidence?

- Motivating evidence: Result 1 preserves task substitution, missing-conjunct, attribution, historical-completion and invented-requirement errors.
- Factor to change: Main-agent-authored next prompt candidate.
- Factors to hold constant: Current handler and provider settings, immutable baseline, diagnostic inputs and labels, existing gates and zero case-level regression requirement.
- Evaluation: Frozen diagnostic comparison with explicit per-case event/state/route changes; full old-set and replacement-holdout validation only if diagnostic results warrant it.
- Priority: High; follows the user's authorized refinement request.
