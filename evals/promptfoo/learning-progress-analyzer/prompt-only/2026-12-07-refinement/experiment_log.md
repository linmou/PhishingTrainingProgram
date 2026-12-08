# Intent

Record authorized prompt refinement, case-level regression checks, and complete input/output evidence for each candidate.

# Experiment: Prompt-only coverage refinement with case-level non-regression

## Metadata

- Log status: running (Candidates 02–05 diagnostics rejected; next candidate pending)
- Created: 2026-12-07T20:27:55Z
- Updated: 2026-12-07T20:49:39Z
- Author or agent: Codex experiment runner; experiment-log-writer maintains this log.
- Repository: `/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/classifier-covered-prompt`
- Initial source commit: `f4e6dd2ce7572e9bedcf6d4d24234522cbea958a`
- Working directory: `/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/classifier-covered-prompt`
- Results address: `output/prompt-only-refinement-20261207/candidate-05-diagnostic/summary-1796676529191.json` (latest candidate; earlier result addresses retained below)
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

### Command 2: Verify corrected refinement adapter

- Status: Executed.
- Timestamp: Output file last modified at 2026-12-07T20:35:29.531Z; exact launch timestamp not retained.
- Working directory: `/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/classifier-covered-prompt`.
- Environment: Local Node offline tests; no API calls.
- Exit status: 0.
- Output or log: `output/prompt-only-refinement-20261207/refine-test.log`.

```bash
rtk proxy sh -c 'node --test evals/promptfoo/learning-progress-analyzer/prompt-only/2026-12-07-refinement/refine.test.cjs > output/prompt-only-refinement-20261207/refine-test.log 2>&1'
```

Observed result: 4/4 tests pass. Cases verify unchanged-evidence reproduction, missing-record denominators, rejection of silently altered saved scores, and invalid descriptive rows blocking validity. Test output includes intentionally altered fixtures; those diagnostic counts are not a new classifier run.

### Command 3: Candidate 03 diagnostic

- Status: Executed.
- Timestamp: 2026-12-07T20:36:42.618Z to 2026-12-07T20:37:21.397Z.
- Working directory: `/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/classifier-covered-prompt`.
- Environment: Node 25.9; same main-checkout `.env` credential source and frozen Qwen endpoint/settings; four workers.
- Exit status: 0 (runner completion; one target outcome is invalid).
- Output or log: `output/prompt-only-refinement-20261207/candidate-03-diagnostic/run.log`; session `execution-1796675841397.json`; summary `summary-1796675841873.json`.

```bash
rtk proxy sh -c 'node evals/promptfoo/learning-progress-analyzer/prompt-only/2026-12-07-refinement/refine.cjs run output/prompt-only-refinement-20261207/candidate-03-diagnostic --num_workers 4 > output/prompt-only-refinement-20261207/candidate-03-diagnostic/run.log 2>&1'
```

## Results

### Result 4: Candidate 05 improves diagnostic accuracy but still fails H1

- Informs: RQ1/H1.
- Run status: completed diagnostic; full validation and new holdout calls not run.
- Input: Same 59 scored targets in 48 message jobs, baseline reused unchanged.
- Configuration: Source `90b33d2ae45bc5856db7f25ab5243426424df226`; final prompt-file SHA256 `c881490f39632542ce2b471d7872af2a27abe4f275b8692436ac7222ab131df5`; frozen manifest object SHA256 `e0c4096a9b71488934c6335163cba6a6604f1ec04f49e368e65b456407fff40b`.
- Output: `output/prompt-only-refinement-20261207/candidate-05-diagnostic/summary-1796676529191.json`, file SHA256 `b4ff3401e17692d65b39fac9fa29a426a26cf5c61c296463da4a84db1475d217`.
- Metric and value: 147 calls = 144 initial + three repairs; all 59 target outcomes valid. Baseline → candidate events 37/59 → 48/59; states 37/59 → 49/59; routes 55/59 → 58/59; false covered 8 → 5; missed covered 12 → 4.
- Case-level regressions: `E08`, `E11`, `inventory_REAL-9-KP4`, and `propagated_S05` (route-only).
- Event improvements: `E05`, `R06`, `V06`, `af86353_N02`, `af86353_NH08`, `af86353_NH16`, `af86353_V04`, `focused_F06`, `focused_F07`, `focused_F14`, `inventory_REAL-8-KP3`, `inventory_REAL-9-KP3`, `inventory_REAL-9-KP5`, and `propagated_S04`.
- Remaining false-covered cases: `FH06`, `af86353_N05`, `af86353_NH03`, `focused_F03`, and `inventory_REAL-2-KP2`. Missed-covered cases: `D08`, `E08`, `inventory_REAL-8-KP2`, and `inventory_REAL-9-KP4`.
- Observation: This candidate has the best diagnostic event count among Candidates 02–05 and substantially reduces missed coverage, but five false-covered outcomes and four case-level regressions remain.
- Interpretation: Reject Candidate 05 under unchanged H1. Diagnostic improvement is useful development evidence and does not establish acceptance or independent generalization.
- Representative input/output pairs: `candidate-05-diagnostic/generations/candidate--focused_F06.json`, `candidate--focused_F07.json`, and `candidate--focused_F14.json` retain improvements; `candidate--focused_F03.json`, `candidate--FH06.json`, and `candidate--E08.json` retain remaining failure evidence. All generation files preserve full inputs, provider outputs and applied results.
- Evidence path: `output/prompt-only-refinement-20261207/candidate-05-diagnostic/generations/`; 48 files, 4,181,171 bytes; sorted filename-record collection SHA256 `abf08081ad0c828f0f624328c8db0e039100761acc7e45daba55170e1bb8e880`, calculated using the prior method. Run identifier `candidate-05-diagnostic`; generation command: Command 5.

### Result 3: Candidate 04 reduces false coverage but introduces more regressions

- Informs: RQ1/H1.
- Run status: completed diagnostic; full validation not run and new holdouts untouched.
- Input: Same 59 targets across 48 message jobs; unchanged baseline.
- Configuration: Source `f05352ed091bd6ce18fea177973794e4be6b48cf`, final prompt-file SHA256 `7e54d039bf72d2a89c1f3c91b9fabfd9cd65188bf45e8c8cfa29ed51ae48b5b0`; manifest object SHA256 `f2baad882c84fc166bcd788f286133ba08b809ee43dad7de8569760f1a8e6d5d`, file-byte SHA256 `3fde74fe8899eb6e3d6194d52b008aa6c4dea9ae8e3f344c32bc630be473288d`.
- Output: `output/prompt-only-refinement-20261207/candidate-04-diagnostic/summary-1796676192159.json`, file SHA256 `bf1f89b91e4c6b6d23960b706d01d647bb5c32670a0e92237a15d7c887267198`.
- Metric and value: 144 calls, no repairs, all 59 target outcomes valid. Baseline → candidate events 37/59 → 34/59, states 37/59 → 35/59, routes 55/59 → 54/59; false covered 8 → 5; missed covered 12 → 14.
- Case-level regressions: `E01`, `E07` (`initial_signal` instead of no event), `E08`, `H10`, `H15`, `N06`, `af86353_N03`, `af86353_N04`, `af86353_NH07`, `af86353_V03`, `inventory_REAL-9-KP4`, and `propagated_S05` (route-only).
- Event improvements: `E05`, `af86353_N02`, `af86353_NH16`, `focused_F03`, `focused_F07`, `focused_F14`, `inventory_REAL-8-KP3`, and `propagated_S04`.
- Observation: False coverage falls and some previously persistent focused errors improve, but exact events and states worsen, missed coverage rises, and twelve case-level regressions remain.
- Interpretation: Reject Candidate 04 under H1. Reduced false coverage does not compensate for introduced regressions or remaining false coverage.
- Representative input/output pairs: `candidate-04-diagnostic/generations/candidate--focused_F03.json`, `candidate--focused_F07.json`, and `candidate--focused_F14.json` retain improved focused evidence; `candidate--E07.json` and `candidate--N06.json` retain regression evidence. All exact requests, responses and handler outcomes remain in the generation directory.
- Evidence path: `output/prompt-only-refinement-20261207/candidate-04-diagnostic/generations/`; 48 files, 4,763,751 bytes; sorted filename-record collection SHA256 `35fe279b595e43088b456ae4e7357ea13a064bf2d1ae08949a4b974f350ddf4f`, using the method above. Run identifier `candidate-04-diagnostic`; generation command: Command 4.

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

### Result 2: Candidate 03 improves diagnostic event count but fails acceptance

- Informs: RQ1/H1.
- Run status: completed diagnostic with one invalid target; full validation not run.
- Input: Same 59-target, 48-job diagnostic; unchanged retained baseline. No unseen holdout calls.
- Configuration: Source commit `0c7f68cdc65f0073b3fff720fedc09b1ede9e22c` plus frozen Candidate 03 prompt; creation time `2026-12-07T20:36:01.424Z`; frozen manifest object SHA256 `fdade9052fe3aa01429e80b32d4359788911a763e042b083e966653c17d60bce`, exact-file-byte SHA256 `3d682288ebc36922825b7cfcbdf6bb623dcddc599631318a8c5604dba793b679`.
- Output: `output/prompt-only-refinement-20261207/candidate-03-diagnostic/summary-1796675841873.json`, exact-file SHA256 `4d54405cb16267d310050490933cc343a520114640b64c36dccd6cea24dd4963`.
- Metric and value: 146 provider calls = 144 initial + two format repairs. 58/59 target outcomes valid. Correct events baseline → candidate: 37/59 → 39/59; states 37/59 → 40/59; routes 55/59 → 54/59. False covered: 8 → 7; missed covered: 12 → 9.
- Case-level regressions: `E08`, `af86353_N03`, `inventory_REAL-9-KP1`, and `propagated_S05` (route-only). Event improvements: `af86353_NH08`, `af86353_NH16`, `focused_F07`, `inventory_REAL-8-KP3`, and `propagated_S04`.
- Observed invalid output: `focused_F14` returns `AI_OUTPUT_TRUNCATED`, with provider finish reason `length` at the unchanged 2400-token limit. This is not format-repair exhaustion. Its visible explanation oscillates before truncation.
- Observation: More exact events pass and fewer answers are falsely covered than baseline on the diagnostic subset, but seven false-covered cases, four introduced case-level regressions, and invalid output remain.
- Interpretation: Reject Candidate 03 under H1. Aggregate improvement cannot replace zero case-level regression, zero false coverage and complete validity. The increased explanation allowance coincides with one truncation; this run does not isolate that allowance's causal effect.
- Representative pairs: `candidate-03-diagnostic/generations/candidate--focused_F03.json` and `candidate--focused_F06.json` omit the observation when listing requirements; `candidate--FH06.json` misattributes the other learner; `candidate--E08.json` imports an extra tutor question as a requirement; `candidate--R06.json` invents implied behavior; `candidate--focused_F14.json` preserves the oscillating/truncated explanation. All files retain exact inputs and outputs.
- Evidence path: `output/prompt-only-refinement-20261207/candidate-03-diagnostic/generations/`; 48 files, 4,397,583 bytes. Collection SHA256 `368bf996ba98b947a22d04e21ae5068951da769b27766f3fb7825a20e2813d9b`, using the filename-sorted `{path,size,sha256}` JSON method above. Run identifier: `candidate-03-diagnostic`; generation command: Command 3.
- Limits: Diagnostic selection is exposed, difficult material; no claim of full-set improvement or independent generalization follows.

## Iterations

### Iteration 4: 2026-12-07T20:49:39Z

- Hypothesis: H1, addressing RQ1.
- Source commit: `90b33d2ae45bc5856db7f25ab5243426424df226` with the final main-agent Candidate 05 prompt frozen by hash.
- Files or configs changed: Prompt literal rewritten as shorter rules, six generic contrastive examples, semantic event priority and 150-word factual explanation; audit/manifest/summary documentation and this log. Provider settings and handler remain fixed.
- Commands: Command 5.
- Results: Result 4.
- Decision: reject.
- Decision reason: Five false-covered outcomes and four case-level regressions violate H1 despite 48/59 correct diagnostic events and fewer missed-covered cases.
- Revision note: Preserve Candidate 05 before the main agent's next authorized refinement; no unseen holdout calls occurred.

### Iteration 3: 2026-12-07T20:44:00Z

- Hypothesis: H1, addressing RQ1.
- Source commit: `f05352ed091bd6ce18fea177973794e4be6b48cf` plus final frozen Candidate 04 main-agent prompt.
- Files or configs changed: Prompt literal scope/ownership/event precedence instructions, bounded observation/behavior mapping, 180-word explanation allowance and abbreviated-example scope caveat; candidate audit/manifest/summary documentation and this log. The runner changed no runtime semantics.
- Commands: Command 4 below.
- Results: Result 3.
- Decision: reject.
- Decision reason: Five false-covered outcomes and twelve case-level regressions violate H1; event accuracy and missed coverage also worsen versus the immutable baseline.
- Revision note: Preserve Candidate 04 before the main agent's next authorized refinement. No full validation or replacement-holdout call occurred.

### Iteration 1: 2026-12-07T20:32:50Z

- Hypothesis: H1, addressing RQ1.
- Source commit: `f4e6dd2ce7572e9bedcf6d4d24234522cbea958a`, with the main agent's uncommitted Candidate 02 prompt and experiment files frozen by hash.
- Files or configs changed: `tutor-system/src/services/learningAnalysisPrompt.ts` (prompt literal only; owned by main agent); refinement `refine.cjs` (thin frozen comparison adapter), associated tests, `audit-candidate02.json`, manifests and this log. Exact source artifacts are recorded in the frozen manifest.
- Commands: Command 1.
- Results: Result 1.
- Decision: reject.
- Decision reason: Nine false-covered outcomes and seven case-level regression cases violate H1. No replacement holdouts were exposed through calls for this rejected diagnostic.
- Revision note: Main agent intends to refine Candidate 03 after preserving Candidate 02 in a commit. The runner does not modify classifier prompt semantics.

### Iteration 2: 2026-12-07T20:38:30Z

- Hypothesis: H1, addressing RQ1.
- Source commit: `0c7f68cdc65f0073b3fff720fedc09b1ede9e22c` with the frozen main-agent Candidate 03 prompt change.
- Files or configs changed: Classifier prompt literal (requirement/quote/source mapping, explanation cap 45→250, attribution/conjunction/partial evidence instructions); `refine.cjs` and tests (all-record validity and raw-score recomputation); audit and result artifacts; this log. Provider settings remain fixed.
- Commands: Commands 2 and 3.
- Results: Result 2 and the four passing adapter tests.
- Decision: reject.
- Decision reason: Seven false-covered outcomes, four case-level regressions and one invalid target violate H1 despite improved aggregate diagnostic counts.
- Revision note: Preserve this candidate and full evidence before any main-agent-authorized Candidate 04 refinement. No new holdout calls were made.

## Corrections And Deviations

- 2026-12-07T20:49:39Z: Latest-results index advances from retained Candidate 04 summary to Candidate 05 summary. Earlier evidence remains unchanged.

- 2026-12-07, Candidate 05 before calls: Independent audit prompted broadening the contradiction condition from direct denial alone to direct denial or a conflicting claim/action about required meaning. Unsafe behavior outside required target scope is still not automatically contradiction. Final prompt-file SHA256 `c881490f39632542ce2b471d7872af2a27abe4f275b8692436ac7222ab131df5` supersedes `3a75763017747ba06da5f204fa331a3b1af1401ca60e91c0cb61cac5a277ec1d`. The prior freeze is retained as `candidate-05-diagnostic/pre-audit-superseded-frozen.json`, with zero API calls under it. Final manifest object SHA256 `e0c4096a9b71488934c6335163cba6a6604f1ec04f49e368e65b456407fff40b`; counts remain 59 targets, 48 jobs, 144 initial calls. Final audit is pending before calls.

- 2026-12-07T20:44:00Z: Latest-results index advances from retained Candidate 03 summary to Candidate 04 summary. Earlier evidence remains unchanged.

- 2026-12-07, Candidate 04 before calls: Prompt hash `713bb92a7952133b070de46d79b6f0c93718e82905fce805453a028eb9b1bdcc` is superseded by `7e54d039bf72d2a89c1f3c91b9fabfd9cd65188bf45e8c8cfa29ed51ae48b5b0`. The main agent added a general instruction that examples use abbreviated targets, so their verdicts must not transfer when actual `area_text` contains additional or different tasks. An initial freeze attempt detected the concurrent source/hash mismatch and produced no manifest or API calls. The final manifest is `output/prompt-only-refinement-20261207/candidate-04-diagnostic/frozen.json`, object SHA256 `f2baad882c84fc166bcd788f286133ba08b809ee43dad7de8569760f1a8e6d5d`; counts remain 59 targets, 48 jobs, 144 initial calls. Initial-hash audit was clear; the final small change is under independent review before calls. No result is asserted under either Candidate 04 hash.

- 2026-12-07T20:31:27Z: A pre-audit Candidate 02 freeze was superseded and retained before any API calls. The final diagnostic selection expands 32 original failure/regression IDs with their controlled-pair siblings, sequence predecessors and complete inventories, producing 59 target cases across 48 message jobs. This preserves meaningful pair, sequence and inventory evaluation. Expected initial candidate calls: 144. The matching baseline is reused unchanged.
- 2026-12-07T20:32:50Z: A subsequent adapter audit requested all-row validity checking and recomputation of saved scores. The runner will apply these measurement checks to future candidate freezes; Candidate 02's original frozen runner and outputs remain retained. This correction changes adapter validation, not the classifier prompt.
- 2026-12-07T20:38:30Z: Canonical latest-results address advances from Candidate 02's retained `summary-1796675478318.json` to Candidate 03's `summary-1796675841873.json`. This changes the index pointer only; earlier evidence is preserved.

## Analysis Notes

### Command 5: Completed Candidate 05 diagnostic

- Status: Executed.
- Timestamp: 2026-12-07T20:48:14.876Z to 2026-12-07T20:48:48.816Z.
- Working directory: `/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/classifier-covered-prompt`.
- Environment: Same Node runtime, main-checkout `.env` credential source, frozen Qwen settings, four workers.
- Exit status: 0.
- Output or log: `output/prompt-only-refinement-20261207/candidate-05-diagnostic/run.log`; session `execution-1796676528816.json`; summary `summary-1796676529191.json`.

```bash
rtk proxy sh -c 'node evals/promptfoo/learning-progress-analyzer/prompt-only/2026-12-07-refinement/refine.cjs run output/prompt-only-refinement-20261207/candidate-05-diagnostic --num_workers 4 > output/prompt-only-refinement-20261207/candidate-05-diagnostic/run.log 2>&1'
```

### Candidate 05 preregistration: 2026-12-07

- Authorization and status: Main agent authorized another diagnostic candidate; independent audit pending before calls. No Candidate 05 output is asserted.
- Source: Base commit `90b33d2ae45bc5856db7f25ab5243426424df226`; prompt-file SHA256 `3a75763017747ba06da5f204fa331a3b1af1401ca60e91c0cb61cac5a277ec1d`.
- Changed factor: Prompt literal rewritten into shorter rules with six general contrastive teaching examples from different scenarios and no evaluation IDs. Contrasts distinguish intended action sufficient for a narrow action target versus incomplete compound targets; learner-owned earlier observation versus tutor evidence; actual target scope versus extra tutor questions; an explained mechanism plus unsafe intent versus contradiction of the target; and conjunctive versus alternative tasks. Numbered semantic event priority is retained.
- Explanation change: Factual explanation allowance becomes 150 words, down from Candidate 04's 180; provider settings, handler and output contract remain unchanged.
- Prediction: Shorter instructions and general contrasts improve consistent target scoping and evidence attribution while retaining complete evidence, reducing false coverage and case-level regressions. H1 and every gate remain unchanged; teaching examples are not evidence of success.
- Inputs and calls: Same 59 diagnostic target cases across 48 message jobs, 144 expected initial calls, unchanged reused baseline. No unseen holdout exposure.
- Outcome: Not produced; append freeze, audit, command and result evidence when available.

### Command 4: Completed Candidate 04 diagnostic

- Status: Executed.
- Timestamp: 2026-12-07T20:42:29.298Z to 2026-12-07T20:43:11.713Z.
- Working directory: `/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/classifier-covered-prompt`.
- Environment: Same Node runtime, main-checkout `.env` credentials and frozen Qwen provider settings; four workers.
- Exit status: 0.
- Output or log: `output/prompt-only-refinement-20261207/candidate-04-diagnostic/run.log`; session `execution-1796676191713.json`; summary `summary-1796676192159.json`.

```bash
rtk proxy sh -c 'node evals/promptfoo/learning-progress-analyzer/prompt-only/2026-12-07-refinement/refine.cjs run output/prompt-only-refinement-20261207/candidate-04-diagnostic --num_workers 4 > output/prompt-only-refinement-20261207/candidate-04-diagnostic/run.log 2>&1'
```

### Candidate 04 preregistration: 2026-12-07

- Authorization and status: Main agent authorized the next diagnostic candidate. Independent audit is pending before freeze/run. No Candidate 04 result is asserted.
- Source: Base commit `f05352ed091bd6ce18fea177973794e4be6b48cf`; prompt-file SHA256 `713bb92a7952133b070de46d79b6f0c93718e82905fce805453a028eb9b1bdcc`. Main agent changes only the prompt literal; Candidate 03 evidence remains immutable.
- Proposed mechanism: The target's `area_text` determines scope, while tutor questions and overall safety concerns add no requirements. Attributed quotations are not the learner's own evidence unless endorsed or explained. Pending items may receive full understanding directly. Per-item event eligibility takes priority over a broad empty-output instruction, with transfer priority preserved. Use bounded factual observation/behavior requirement mapping; anchor new evidence to a current learner quote while allowing earlier learner history to complete coverage.
- Additional changed factor: Explanation cap decreases from Candidate 03's 250 words to 180 words; provider output cap remains 2400 tokens. Inspect validity and truncation as well as semantic outcomes.
- Prediction: Scope restriction, ownership checks and bounded mapping reduce invented requirements, attribution errors, missed coverage and truncation without introducing baseline-correct regressions. H1 and all gates remain unchanged.
- Inputs and calls: Same 59-target, pair-complete diagnostic, 48 message jobs, 144 expected initial calls; reused immutable baseline. No new independent holdouts.
- Outcome: Not produced; append exact freeze/audit/execution evidence after it becomes available.

### Candidate 03 preregistration: 2026-12-07T20:35:57Z

- Authorization: Main agent authorized the next prompt candidate under the user's iterative refinement request. The main agent subsequently confirmed independent audit clear for exact prompt hash `7cf3e8bdf03cb2fe5018698daa160ef2bb41b7bd5c85783f8f3e0085e0d220d6` before calls; no Candidate 03 API result is asserted.
- Source: `0c7f68cdc65f0073b3fff720fedc09b1ede9e22c`, preserving Candidate 02. Candidate 03 prompt-file SHA256: `7cf3e8bdf03cb2fe5018698daa160ef2bb41b7bd5c85783f8f3e0085e0d220d6`; only the prompt literal changes.
- Proposed mechanism: Require an explanation mapping each required task to the learner's quote and source, or mark it missing, before selecting the event. Explicitly separate conjunctive actions; attribute evidence by user ID rather than role; evaluate contradiction relative to the target; retain `initial_signal` for sufficient partial evidence; questions alone are not demonstrations.
- Additional changed factor within the prompt: Explanation word cap increases from 45 to 250. The provider's 2400-token output cap remains unchanged. Longer requested explanations could affect output length and completion validity; inspect those outcomes alongside semantic correctness.
- Prediction: This requirement-by-requirement evidence mapping reduces false coverage and case-level regressions while retaining legitimate partial and complete evidence. H1 and all existing gates remain unchanged; any false coverage or baseline-correct regression rejects this candidate.
- Inputs: Same 59-target, 48-message diagnostic, including pair siblings and sequence predecessors. All Candidate 02 regressions are included. Expected initial calls: 144. No new independent holdouts are exposed.
- Adapter correction: Future freezes validate every supporting record's arm/job identity and validity, and recompute saved scores from raw results. Command 2 verifies these measurement changes. The runner changes no prompt semantics.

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
