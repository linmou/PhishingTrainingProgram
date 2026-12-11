# Intent

Record the frozen prompt comparison, its acceptance criteria, execution evidence, and interpretation.

# Experiment: Prompt-only observation and behavior coverage comparison

## Metadata

- Log status: completed (candidate rejected)
- Created: 2026-12-07T20:08:49Z
- Updated: 2026-12-07T20:18:13.645Z
- Author or agent: Codex experiment runner; experiment-log-writer maintains this log.
- Repository: `/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/classifier-covered-prompt`
- Initial source commit: `1cbf75874ec612a2833e7a6e589ea45e54769090`
- Working directory: `/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/classifier-covered-prompt`
- Results address: `output/prompt-only-coverage-20261207/` (local evidence root; index is the frozen manifest and per-run summaries below)
- Experiment directory: `evals/promptfoo/learning-progress-analyzer/prompt-only/2026-12-07-coverage/`
- Planned raw evidence directory: `output/prompt-only-coverage-20261207/`

## Research Questions

### RQ1: Does the frozen candidate prompt reduce false covered classifications without regressing actual handler performance?

- Origin: New question
- Prior result motivating this question: Not applicable. The user requested an experiment demonstrating whether the prompt change helps.
- Answer criterion: Compare baseline and candidate on identical frozen inputs. Report event confusion matrices and macro-F1, state false positives and false negatives, validity, controlled pairs, and subgroup regression. The candidate must meet zero false-covered outcomes, validity 1, controlled-pair gates, event/state/route accuracy at least 0.8, and no aggregate subgroup regression.

### RQ2: Does the inexpensive advisory judge correctly distinguish complete from incomplete coverage on the frozen calibration cases?

- Origin: New question
- Prior result motivating this question: Not applicable. The user authorized the existing Codex/DDhome connection for an inexpensive LLM judge.
- Answer criterion: Report schema validity and agreement with the eight frozen calibration labels before interpreting sampled semantic reviews. Judge advice is advisory; frozen classifier labels remain the comparison reference.

## Hypotheses

### H1 (addresses RQ1): The candidate lowers false-covered outcomes versus baseline and meets all preregistered gates without aggregate subgroup regression.

- Expected observation: Fewer false-covered outcomes, zero candidate false-covered outcomes, validity 1, passing controlled pairs, event/state/route accuracy at least 0.8, and no aggregate subgroup regression.
- Rejection observation: Any candidate false-covered outcome, aggregate subgroup regression, or failed gate.
- Status: preregistered

No hypothesis was supplied for RQ2; calibration is a descriptive quality check.

## Experiment Design

- Independent factor changed: Only the `TRANSFER_ANALYSIS_SYSTEM_PROMPT` literal, comparing the current baseline prompt with the frozen candidate prompt.
- Factors held constant: Actual current handler and dependencies; identical target text, dialogue context, and inputs per arm; `qwen3.5-flash`, temperature 0, `max_tokens` 2400, `enable_thinking` false, JSON-object response format. Each case/arm invokes the actual handler once; it performs three provider calls and its actual majority vote. Its existing bounded contract repair remains part of execution.
- Data or inputs: The full 118 historical logical cases; focused observation-only, behavior-only, complete, across-message, conjunction/alternative, attribution, and contradiction/recovery cases; 16 freshly authored independent holdouts; and 4–6 full-inventory message groups. Historical material is regression evidence. Exact frozen counts and hashes are Unknown until the runner writes its manifest; append that manifest before interpreting results.
- Evaluation method: Frozen-label scoring with event confusion matrices and macro-F1; resulting coverage false positives and false negatives; validity and controlled pairs. Report each member, pooled members, a fixed first-two-member diagnostic, and actual three-member majority. Report historical, ecological/focused, and fresh independent partitions separately. Sequence cases propagate each arm's own prior result.
- Stopping rule: One frozen candidate comparison, with only the actual handler's bounded format repair. Internal provider-call checkpoint at or below 1100 calls. Record interruptions and errors as results. No adaptive prompt selection is part of this comparison.
- Known confounders: One handler realization per case/arm; provider nondeterminism despite temperature 0; agent-authored labels pending review; exposed historical cases; and legitimate downstream differences caused by each arm's propagated sequence state.

### Advisory semantic review

- Model and connection: `gpt-6-luna` through the authorized DDhome Responses API at `https://642222.xyz/v1/responses`; credential variable `DDHOME_API`.
- Configuration: Medium reasoning, `max_output_tokens` 2000, `store` false, four workers.
- Calibration input: Eight frozen cases in `judge-calibration.json`.
- Planned calibration raw output: `output/prompt-only-coverage-20261207/judge-calibration/`.
- Review procedure: After calibration, perform blinded sampled semantic review of inputs. The judge receives no frozen gold label, arm identifier, or classifier output in its input. Preserve request/response pairs and configuration metadata.
- Interpretation: Judge advice never overrides frozen labels. Report disagreements and calibration failures explicitly. Exact review sample selection is Unknown until the owner supplies or freezes it.
- Supporting files supplied by the runner: `compare.cjs` and `focused-cases.json`. The main agent owns `advisory-judge.cjs`, `advisory-judge.test.cjs`, and the calibration.

## Execution Commands

At initial plan creation, commands had not been supplied. The following dated execution records were subsequently supplied by their execution owners.

### Command 1: Calibrate the advisory judge

- Status: Executed
- Timestamp: 2026-12-07T20:09:44.690Z to 2026-12-07T20:09:51.267Z
- Working directory: `/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/classifier-covered-prompt`
- Environment: Existing `DDHOME_API` environment credential; DDhome endpoint/model/settings recorded above; no credential value recorded.
- Exit status: 0
- Output or log: `output/prompt-only-coverage-20261207/judge-calibration/summary-1796674191270.json`; full manifest and request/response records in its parent directory.

```bash
rtk proxy node evals/promptfoo/learning-progress-analyzer/prompt-only/2026-12-07-coverage/advisory-judge.cjs evals/promptfoo/learning-progress-analyzer/prompt-only/2026-12-07-coverage/judge-calibration.json output/prompt-only-coverage-20261207/judge-calibration --num_workers 4
```

### Command 2: Verify the comparison harness

- Status: Executed
- Timestamp: 2026-12-07T20:11:29Z
- Working directory: `/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/classifier-covered-prompt`
- Environment: Node 25.9, local offline tests.
- Exit status: 0
- Output or log: `output/prompt-only-coverage-20261207/harness-test.log`

```bash
rtk proxy sh -c 'node --test evals/promptfoo/learning-progress-analyzer/prompt-only/2026-12-07-coverage/compare.test.cjs > output/prompt-only-coverage-20261207/harness-test.log 2>&1'
```

### Command 3: Run the frozen advisory review

- Status: Executed
- Timestamp: 2026-12-07T20:12:42.544Z to 2026-12-07T20:13:12.524Z
- Working directory: `/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/classifier-covered-prompt`
- Environment: Existing `DDHOME_API` credential; same DDhome model/request settings as calibration.
- Exit status: 0
- Output or log: `output/prompt-only-coverage-20261207/judge-review/summary-1796674392543.json`; manifest and complete request/response pairs in its parent directory.

```bash
rtk proxy node evals/promptfoo/learning-progress-analyzer/prompt-only/2026-12-07-coverage/advisory-judge.cjs output/prompt-only-coverage-20261207/judge-inputs-v2.json output/prompt-only-coverage-20261207/judge-review --num_workers 4
```

### Classifier launch notification (execution record pending)

The runner reported the command below launched after the final freeze. It was still running when reported; exit status and exact start timestamp are Unknown and will be supplied by the runner before a completed command entry is recorded.

```bash
rtk proxy sh -c 'node evals/promptfoo/learning-progress-analyzer/prompt-only/2026-12-07-coverage/compare.cjs run output/prompt-only-coverage-20261207 --num_workers 4 > output/prompt-only-coverage-20261207/classifier-run.log 2>&1'
```

### Command 4: Completed classifier comparison

- Status: Executed; the launch notification above is retained as historical context.
- Timestamp: 2026-12-07T20:12:38.962Z to 2026-12-07T20:14:54.505Z.
- Working directory: `/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/classifier-covered-prompt`.
- Environment: Node 25.9; credentials from `/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram/tutor-system/.env`; verified frozen Qwen endpoint/model/settings; four workers.
- Exit status: 0.
- Output or log: `output/prompt-only-coverage-20261207/classifier-run.log`; `execution-1796674494505.json`; `summary-1796674494931.json`.

```bash
rtk proxy sh -c 'node evals/promptfoo/learning-progress-analyzer/prompt-only/2026-12-07-coverage/compare.cjs run output/prompt-only-coverage-20261207 --num_workers 4 > output/prompt-only-coverage-20261207/classifier-run.log 2>&1'
```

### Command 5: Replay every saved handler record offline

- Status: Executed.
- Timestamp: Output file last modified at 2026-12-07T20:16:17.824Z; exact command start timestamp unavailable. This timestamp is filesystem evidence, not a reconstructed launch time.
- Working directory: `/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/classifier-covered-prompt`.
- Environment: Node 25.9, offline replay of retained responses; no network calls.
- Exit status: 0.
- Output or log: `output/prompt-only-coverage-20261207/replay-verification.log`.

```bash
rtk proxy sh -c 'node evals/promptfoo/learning-progress-analyzer/prompt-only/2026-12-07-coverage/finalize.cjs > output/prompt-only-coverage-20261207/replay-verification.log 2>&1'
```

### Command 6: Final combined offline tests

The final combined offline test command below completed with exit 0 and 7/7 tests passing. Its log last-modified timestamp is 2026-12-07T20:18:13.645Z; exact start timestamp was not retained. Working directory is the repository above; environment is Node 25.9, local offline. Output: `output/prompt-only-coverage-20261207/final-tests.log`.

```bash
rtk proxy sh -c 'node --test evals/promptfoo/learning-progress-analyzer/prompt-only/2026-12-07-coverage/compare.test.cjs evals/promptfoo/learning-progress-analyzer/prompt-only/2026-12-07-coverage/advisory-judge.test.cjs > output/prompt-only-coverage-20261207/final-tests.log 2>&1'
```

Status: Executed. This verifies handler member/repair/error paths, scoring and fixed manifest structure, and advisory request/response mechanics; it does not test semantic wording. This supplies the final combined test provenance in addition to Command 2.

## Results

### Result 1: Advisory calibration

- Informs: RQ2
- Run status: completed
- Input: Eight frozen calibration cases in `judge-calibration.json`; full supplied inputs preserved in `judge-calibration/manifest.json`.
- Configuration: `gpt-6-luna`, DDhome Responses API, medium reasoning, 2000 output-token limit, `store` false, four workers.
- Output: `output/prompt-only-coverage-20261207/judge-calibration/summary-1796674191270.json`.
- Metric and value: 8/8 schema-valid responses; 8/8 agreement with frozen semantic-completeness labels. Usage: 30,216 input tokens and 785 output tokens. Actual DDhome billing cost unavailable; no cost estimate asserted.
- Observation: The judge identified observation-only and behavior-only answers as incomplete, full evidence as complete, and distinguished conjunctions, alternatives, own history, tutor history, and contextual short answers in these eight cases.
- Interpretation: This small calibration supports advisory use on this sample; it does not establish general judge reliability or replace frozen classifier labels.
- Representative input/output evidence: `judge-calibration/manifest.json`, `judge-calibration/responses/`, and the row-level verdicts in the summary preserve every calibration pair.
- Evidence path: `output/prompt-only-coverage-20261207/judge-calibration/` (10 files, 87,302 bytes). Collection SHA256: `fb22e11236572981560b975c7d17c7bd6196e9844eac5d550e153db6f5fe9360`, computed over `JSON.stringify` of recursively path-sorted `{path,size,sha256}` file records. Run identifier: `judge-calibration`; generation command: Command 1. Local location resolves against the working directory above.

### Result 2: Offline harness verification

- Informs: RQ1/H1 measurement validity
- Run status: completed
- Input and configuration: `compare.test.cjs`, Node 25.9, offline.
- Output and evidence path: `output/prompt-only-coverage-20261207/harness-test.log`.
- Metric and value: 5/5 tests passed; command exit 0.
- Observation: The supplied harness verification passed.
- Interpretation: Harness verification supports measurement mechanics; it is not evidence that classifier semantics improved.

### Result 3: Blinded advisory semantic review

- Informs: RQ2 and interpretation of RQ1
- Run status: completed
- Input: All 17 focused and 16 fresh-holdout inputs, frozen in `output/prompt-only-coverage-20261207/judge-inputs-v2.json`; separate private join file preserves evaluator mapping.
- Configuration: Calibrated DDhome request/rubric/parser, with the subsequently added preparation subcommand described below; same model settings as Result 1.
- Output: `output/prompt-only-coverage-20261207/judge-review/summary-1796674392543.json`.
- Metric and value: 33/33 schema-valid responses. Of 30 applicable completeness-to-gold comparisons, 29 agree; two needs-review repair cases and unscored `RECON03` are excluded from that comparison. Usage: 126,342 input tokens and 4,077 output tokens. Actual billing cost unavailable.
- Observation: The judge rejected fresh case `FH15`, a new-context electricity-account transfer, for not mentioning the target's online-game account. Independent adjudication was requested; frozen labels remain unchanged.
- Interpretation: The cheap judge is not fully reliable. It supplies corroborating or disputed semantic evidence, not authority to change classifier gold labels. The completed small calibration did not prevent this transfer-related disagreement.
- Representative input/output evidence: `judge-review/manifest.json`, all files under `judge-review/responses/`, and the private input join file retain complete model pairs and case mapping.
- Evidence path: `output/prompt-only-coverage-20261207/judge-review/` (35 files, 388,110 bytes). Collection SHA256: `69ba11ef6d847896f91f460d4e15a3c8a4b1665232832b224d570e696d00cfe7`, computed with the same sorted file-record method as Result 1. Run identifier: `judge-review`; generation command: Command 3. Local location resolves against the working directory above.

### Result 4: Completed classifier comparison rejects H1

- Informs: RQ1/H1.
- Run status: completed.
- Input: Final frozen manifest with 179 target cases, 178 scored; 173 fixed-state cases and five propagated sequence steps. Exact inventory is recorded above and in the frozen manifest.
- Configuration: One actual handler invocation per message/arm, three members, frozen current baseline versus candidate prompt. Runtime source remains the frozen candidate commit; the independent audit verified that all 157 paired initial request inputs match after replacing only each arm's prompt text.
- Output: `output/prompt-only-coverage-20261207/summary-1796674494931.json`; compact values in this experiment directory's `metrics.json`; interpretation in `README.md`.
- Metric and value: 314/314 handler records valid; 948 provider calls = 942 initial calls + six existing format-repair calls. Baseline → candidate exact events and resulting states: 141/178 → 139/178. False-covered resulting states: 11 → 9; missed-covered states: 15 → 19. Majority macro-F1 on the 173 fixed-state cases: 0.7732345118305939 → 0.8038660344065924. Fixed-event expected-complete cases: 73; covered decisions 59 → 55. Expected-covered resulting states: 78; correctly covered 63 → 59. Paired exact-event changes: ten improvements and twelve regressions. Controlled pairs: 26/42 → 25/42.
- Subgroup evidence: Fresh holdout exact events 13/16 → 15/16, false covered 3 → 1; focused scored cases 12/16 → 12/16, false covered 3 → 3; full inventories 20/28 → 19/28, false covered 3 → 2; ecological cases 17/20 → 15/20, false covered 0 → 1. Member-level, pooled, fixed-first-two, actual-majority and full confusion matrices remain in the raw summary and compact metrics.
- Joint event/state results: Baseline 141 both-pass and 37 both-fail; candidate 139 both-pass and 39 both-fail. Both arms have zero event-only passes, state-only passes, or errors.
- Observation: Some independently authored partial answers improve, but incomplete answers still become covered. Exact accuracy worsens, missed coverage increases, and multiple subgroups regress. All successful parses do not imply semantic correctness.
- Interpretation: H1 is rejected. Nine candidate false-covered outcomes violate the zero-false-covered gate; no-regression, controlled-pair, strict majority macro-F1 and other subgroup/sequence gates also fail. The completed experiment does not justify releasing this frozen prompt.
- Representative input/output pairs: `output/prompt-only-coverage-20261207/generations/candidate--focused_F03.json` (safe action substituted for missing observation); `candidate--FH03.json` (behavior-only answer correctly left partial); `candidate--E07.json` (new false-covered regression). The corresponding `baseline--` files preserve paired comparisons. These are preserved model outputs and exact inputs, not inferred reconstructions.
- Evidence path: `output/prompt-only-coverage-20261207/generations/`; receipt `raw-artifact-receipt.json`. The 314 generation files total 22,914,968 bytes. Ordered SHA256 receipt digest: `f915ad1fbbf3e7921d2f488710ac3e3639f88e6049762db1da6f7db04ca32a7f`. Run identifier: `prompt-only-coverage-20261207`; generation command: Command 4. Local location resolves against the working directory above.
- Limits: One comparison does not estimate a population error rate or establish statistical significance. Inventory rows and repeated historical inputs are dependent observations. Human label review remains pending where declared. The unscored reconstruction is descriptive.

### Result 5: Saved-output replay and independent audit

- Informs: RQ1/H1 measurement validity.
- Run status: completed.
- Input and configuration: All 314 saved handler records, both frozen source snapshots and preserved provider responses; offline execution.
- Output and evidence path: `output/prompt-only-coverage-20261207/replay-verification.log`; `metrics.json`; `independent-audit.json`.
- Metric and value: 314/314 records reproduced every saved request, applied outcome, and score. Six format repairs retained. Independent audit checked 157/157 paired initial request identities and found no reference-label metadata in provider user payloads.
- Observation: The retained raw responses reproduce the reported handler outcomes and scores. In this run, both sequence arms happened to reach identical states, so their stored inputs also match.
- Interpretation: The experiment comparison is reproducible from saved evidence. This integrity result does not convert the rejected semantic candidate into a passing one.

## Iterations

### Iteration 1: 2026-12-07T20:18:10Z

- Hypothesis: H1, addressing RQ1.
- Source commit: `1cbf75874ec612a2833e7a6e589ea45e54769090`.
- Files or configs changed: Experiment-only `compare.cjs`, `compare.test.cjs`, `focused-cases.json`, `finalize.cjs`, `advisory-judge.cjs`, `advisory-judge.test.cjs`, `judge-calibration.json`, provenance/audit/manifest/metrics artifacts, this log and `README.md`. Their factors are measurement implementation, fixed fixtures, blind advisory review, raw replay and documentation. Runtime prompt/source remained frozen during this comparison; raw source snapshots, requests and responses are retained under the local output directory.
- Commands: Commands 1–6. The final combined test record supersedes the need for a separate early advisory-test execution record while preserving the earlier harness test.
- Results: Results 1–5.
- Decision: reject.
- Decision reason: Result 4 retains nine false-covered outcomes, loses two exact-event decisions overall, increases missed-covered outcomes by four, and fails frozen gates. Fresh-holdout improvement is insufficient to support H1.
- Revision note: No prompt refinement was performed in response to this run. Any future prompt refinement requires treating these now-exposed holdouts as regression material and obtaining fresh independent holdouts.

## Corrections And Deviations

- 2026-12-07T20:13:05Z: The initial pre-audit freeze was superseded before any paid classifier call and retained as `output/prompt-only-coverage-20261207/pre-audit-superseded-frozen.json` with its manifest. Independent review found `RECON03` ("find out where I live") could not support an exact event gold without the original full history. It remains descriptive/unscored. This reconstructed replay is separate from the original historical failure evidence; no semantic prompt change was made.
- 2026-12-07T20:13:05Z: Advisory sample selection was specified before review execution as all focused and fresh-holdout inputs, independent of classifier outputs. Planned count was initially 30 (14 focused + 16 fresh); adding three explicitly reconstructed report cases changed it to 33 (17 focused + 16 fresh) before review results. `RECON03` is descriptive only. The owner regenerated judge inputs against the final manifest as `judge-inputs-v2.json` with a separate private join file; prior preparation artifacts remain retained.
- 2026-12-07T20:13:05Z: The advisory runner gained a preparation subcommand after calibration. Its runner hash therefore differs from the calibrated version. The owner reports the request, rubric, and response parser unchanged. Judge inputs contain only plain target text, the current message, and attributed history; state, arm, gold, and classifier output are absent. Recovery and already-covered statuses are excluded from comparing completeness directly with event correctness because a complete answer can require `post_repair_signal`.
- 2026-12-07T20:18:10Z: Hash clarification: the previously recorded `865260c77cde473d6bbd44781ea225101f5bf206c0dab0ca29b42f678ba3c818` is SHA256 of the exact frozen file bytes. The execution record's `59b0111b87af1bd4af300890205ad4e32c72f6c47ead2651991478b1f695d18a` is SHA256 of `JSON.stringify(JSON.parse(file))`. Both were verified against the same unchanged file; they use different serialization.
- 2026-12-07T20:18:10Z: The initial prose summarized event/state/route threshold 0.8. The pre-run frozen manifest also specifies individual macro-F1 ≥0.7, strict majority macro-F1 >0.9, no-event recall ≥0.9, validity 1, all controlled pairs passing, false covered 0, and exact sequence checks. These existing frozen thresholds are not post-result changes.

## Analysis Notes

- 2026-12-07T20:08:49Z: This plan records the supplied comparison design and advisory calibration before any execution result is reported to the writer. The eventual frozen manifest will resolve exact inputs and hashes.
- 2026-12-07T20:13:05Z: Final freeze timestamp is `2026-12-07T20:12:14.957Z`, read from `output/prompt-only-coverage-20261207/frozen.json`. File SHA256: `865260c77cde473d6bbd44781ea225101f5bf206c0dab0ca29b42f678ba3c818`. The freeze contains 179 target cases, 178 scored, in 157 message jobs per arm: 118 historical cases (73 originals + 40 additions + five propagated sequence cases), 17 focused cases (14 controlled + three report reconstructions), 16 fresh fixed-state cases, and 28 inventory targets in six message groups. Fresh-holdout sequence metadata is descriptive and is not propagated. Expected initial provider calls: 942; this excludes bounded repair calls.
- 2026-12-07T20:13:05Z: The final manifest records exact source/configuration/input hashes, baseline reference, snapshots, applicability audit, and production provenance. The recorded production assessment API is version 27, bundle SHA256 `4708a38e336e0599d41fc1fab1b7c9390ac478e31882fd3372f4bbcf81e7f95d`; the main agent verified its handler and prompt against `origin/no_sign_up` using Supabase MCP. Frozen provider endpoint: `https://dashscope-intl.aliyuncs.com/compatible-mode/v1`; seed null; request timeout 90,000 ms; maximum two format attempts per member.
- 2026-12-07T20:18:10Z: Independent adjudication identifies `FH15` as the sole substantive advisory-judge defect; the remaining 32 completeness explanations are supported. The judge correctly recognizes the electricity-account explanation and behavior but rejects the materially different context, whereas TA04 permits such transfer. This analysis is documented in `independent-audit.json`; original labels remain unchanged. The proposed rubric-specific explanation is an inference, not a tested cause.

## Next Research Directions

### Direction 1: Can a later prompt prevent the specific remaining semantic substitutions without losing historical completion?

- Motivating evidence: Result 4 and independent raw inspection show action substituted for observation (`focused_F03`), omitted behavioral conjunct (`focused_F07`), other-learner attribution (`FH06`), and failure to combine own earlier behavior with current observation (`focused_F14`).
- Factor to change: A separately authorized future prompt candidate.
- Factors to hold constant: Handler, provider settings, regression inputs and scoring policy; acquire fresh independent holdouts because this run's holdouts are now exposed.
- Evaluation: Frozen paired comparison with the same zero-false-covered and non-regression gates, including complete-answer recall and all failed mechanisms.
- Priority: High for a future authorized refinement; no such refinement was executed here.

### Direction 2: Can the advisory rubric distinguish legitimate transfer from missing target evidence?

- Motivating evidence: Result 3 and independent adjudication of `FH15` show an otherwise complete transfer answer rejected for context mismatch.
- Factor to change: Advisory rubric's treatment of transfer, in a separate validation.
- Factors to hold constant: Inexpensive judge model/configuration and blinded inputs.
- Evaluation: Independently authored contrast cases for legitimate transfer versus incomplete same-context answers, preserving all disagreements and keeping frozen classifier labels primary.
- Priority: Medium; advisory judge reliability does not determine the current classifier acceptance result.
