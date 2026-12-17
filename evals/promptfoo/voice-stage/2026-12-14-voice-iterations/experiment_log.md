# Intent

Record the controlled voice-prompt refinements, exact execution evidence, and remaining failures needed to assess each candidate without changing its judge.

# Experiment: Compact voice-stage prompt refinement

## Metadata

- Log status: completed local refinement; iteration 6 selected, one noncritical meaning failure retained; changes uncommitted
- Created: 2026-12-15T03:01:53Z
- Updated: 2026-12-15T03:28:53Z
- Author or agent: voice-prompt refinement author; experiment-log-writer agent `/root/experiment_log`
- Repository: PhishingTrainingProgram
- Initial source commit: `c6bb5ffa39b591e951335cfa3abed86b5ac0bc6d`
- Branch: `feat/tutor-voice-stage`; clean at initial inspection, as reported by the executor.
- Working directory: `/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/tutor-voice-stage`
- Results address: `evals/promptfoo/voice-stage/2026-12-14-voice-iterations/report.md`

## Research Questions

### RQ1: Can a voice prompt of at most 400 words preserve candidate-2 draft meaning while retaining distinct and diverse Peer/Adult voices?

- Origin: Derived from [the candidate-2 experiment log](../2026-12-14-voice-stage-eval-c2/experiment_log.md).
- Prior result motivating this question: Candidate 2 preserved meaning in 588/720 outputs and distinguished voices in 275/281 pairs. The owner groups its 132 meaning failures as Guard rewritten (29); facts/clues dropped (29), including four dropped safety stops; acknowledgment dropped (26); certainty changed or claims added through slang (17); praise/credit added (17); question/instruction act changed (11); and actor/honesty changed (3: two actor and one honesty). Peer opening words also clustered.
- Answer criterion: On all 720 exposed development outputs, meaning preservation is at least 95% overall and 100% for Guard and protective-instruction outputs; zero certainty/claim, act, actor/honesty, or dropped-safety-stop failures; voice discrimination is at least 90%; Peer casual-marker share is at least 60%, with no Peer first word above 15%; Adult starts-with-You share is at most 10%; response-length and Guard metrics do not regress against the paired baseline. Every full system prompt is at most 400 words. Retain exact fractions, unresolved errors, and separate evidence for disputed judge failures.

## Hypotheses

### H1 (addresses RQ1): Separating Guard from variation, explicitly preserving every speech act and credited contribution, and limiting casual styling to connectors will meet the acceptance gates within the prompt budget.

- Expected observation: A full development pass meets every RQ1 gate while Peer and Adult retain visibly different and varied expression.
- Rejection observation: Any RQ1 gate remains unmet on a completed full pass. A diagnostic subset cannot establish acceptance.
- Status: preregistered

## Experiment Design

- Independent factors changed: Consolidated voice-prompt wording in `tutor-system/src/services/prompts/tutorVoicePrompt.ts`; initial voice temperature 0.5, with 0.8 available for comparison if diversity is inadequate. Select the lowest evaluated temperature that retains the diversity targets. Each iteration must record the actual prompt diff, word counts, temperature, and any other changed factor.
- Factors held constant: Candidate-2 stage-1 drafts and teaching decisions; production message-builder signature, parser, input fields, retry policy, and always-run voice stage; target `qwen3.8-flash`; judge `deepseek-v4.1-flash` at temperature 0; frozen `rubrics.v2.json` meaning rubric and run-1 calibrated pair rubric; unchanged Guard rubrics and deterministic response-length check. The voice stage receives draft, Guard mode, instruction, and recent tutor replies.
- Data or inputs: Candidate-2 prepared development, ecological, exposed `tutor-v1-sealed`, and exposed `tutor-v2-voice-sealed` partitions: 120 cases × two roles × three repetitions = 720 paired drafts. Draft hashes will be verified before reuse. Exact manifest and hashes: Unknown until preparation supplies them.
- Evaluation method: Voice-only generation on every fixed draft, followed by frozen `meaning_preservation`, blind `voice_pair_discrimination`, deterministic `response_length`, and Guard `guard_tone_safety`, `disruption_correction`, and `learner_dignity` scoring. Report first-word and first-two-word distributions, exact-You opening share, and Peer casual-marker share. Classify observed meaning failures using the seven owner categories above, identifying dropped safety stops explicitly. Keep disputed judge decisions in a separate list without changing their scores.
- Stopping rule: Stop when all RQ1 gates pass on the full development set, or after six iterations. At the cap, preserve the best candidate and report remaining failures. Fixed subsets may be used only for quick diagnosis; every accepted candidate requires full scoring.
- Known confounders: These cases are exposed development evidence, not independent validation. Repeated samples are not independent scenarios. Prompt and temperature changes in the same iteration cannot isolate their separate effects. Frozen-judge errors may affect measured pass rates; disputes remain evidence annotations. Candidate-2 history reconstruction strips speaker prefixes, so parity with production adapters retaining labels requires separate evidence.
- Environment: CPU orchestration and remote model calls through the candidate-2 harness and existing provider transport. Exact runtime, timeout/retry settings, concurrency, and environment reference: Unknown until supplied by the executor.

## Execution Commands

The plan entry at 2026-12-15T03:01:53Z contained no commands and preceded execution. Commands 1–5 were subsequently supplied by the executor. All run from the repository working directory in Metadata, with `tutor-system/.env` read by `evals/promptfoo/v1/runner.js`.

### Commands 1–2: Prepare iteration 1 and verify the harness

- Status: Executed, reported by the executor; preparation produced its freeze at `2026-12-15T03:04:20.794Z`. Exact command start times were not supplied.
- Environment: Existing Node/TypeScript project runtime; `VOICE_ITERATION=i1`. Exact Node version was not supplied.
- Exit status: 0 for the harness test; preparation completed and produced the freeze, but its separate exit-status record was not supplied.
- Output or log: [raw/i1/freeze.json](raw/i1/freeze.json), [harness.test.cjs](harness.test.cjs). Tests verify production parity and retry handling.

```bash
rtk proxy env VOICE_ITERATION=i1 node evals/promptfoo/voice-stage/2026-12-14-voice-iterations/prepare.cjs
rtk proxy env VOICE_ITERATION=i1 node evals/promptfoo/voice-stage/2026-12-14-voice-iterations/harness.test.cjs
```

### Command 3: Generate iteration-1 voiced outputs

- Status: Executed.
- Timestamp: `2026-12-15T03:04:30.927Z` to `2026-12-15T03:05:07.720Z`.
- Environment: `VOICE_ITERATION=i1`; target `qwen3.8-flash`, voice temperature 0.5, `max_tokens` 600, thinking disabled; 24 workers; one transport attempt and 90000 ms timeout, with production retry handling retained.
- Exit status: 0.
- Output or log: [candidate execution metadata](raw/i1/raw/executions/development-ecological-candidate-1797303907720.json), `raw/i1/raw/outputs/*-candidate.json`, and the associated call records.

```bash
rtk proxy env VOICE_ITERATION=i1 node evals/promptfoo/voice-stage/2026-12-14-voice-iterations/run.cjs candidate --num-workers 24
```

### Command 4: Score iteration-1 voiced outputs

- Status: Executed.
- Timestamp: `2026-12-15T03:05:29.308Z` to `2026-12-15T03:06:32.571Z`.
- Environment: `VOICE_ITERATION=i1`; judge `deepseek-v4.1-flash`, temperature 0, `max_tokens` 2000, thinking disabled; 24 workers; two transport attempts and 90000 ms timeout.
- Exit status: 0.
- Output or log: [score execution metadata](raw/i1/raw/executions/development-ecological-score-1797303992571.json), `raw/i1/raw/scores/`, `raw/i1/raw/pairs/`, and associated judge-call records.

```bash
rtk proxy env VOICE_ITERATION=i1 node evals/promptfoo/voice-stage/2026-12-14-voice-iterations/run.cjs score --num-workers 24
```

### Command 5: Summarize iteration 1

- Status: Executed, reported by the executor.
- Timestamp: Summary artifact `2026-12-15T03:06:35.070Z`; exact start time not supplied.
- Environment: `VOICE_ITERATION=i1`; local analysis of saved output and score files.
- Exit status: 0, reported for the completed iteration.
- Output or log: [i1-summary.json](i1-summary.json) and [i1-failures.json](i1-failures.json).

```bash
rtk proxy env VOICE_ITERATION=i1 node evals/promptfoo/voice-stage/2026-12-14-voice-iterations/summarize.cjs
```

### Commands 6–9: Prepare, generate, score, and summarize iteration 2

- Status: Executed; the first summary attempt failed before pair scoring finished, and the same command succeeded after scoring completed.
- Working directory: Repository working directory in Metadata.
- Environment: `VOICE_ITERATION=i2`, existing provider transport and `tutor-system/.env`; target and judge settings match iteration 1, including voice temperature 0.5 and 24 workers for generation/scoring.
- Timestamps: Preparation freeze `2026-12-15T03:07:58.950Z`; generation `2026-12-15T03:07:59.362Z`–`2026-12-15T03:08:36.784Z`; scoring `2026-12-15T03:09:00.535Z`–`2026-12-15T03:10:09.576Z`; successful summary artifact `2026-12-15T03:10:26.945Z`. Exact preparation and summary start times were not supplied.
- Exit status: Generation and scoring 0; first summary invocation 1, rerun 0. Preparation produced the freeze; its separate exit-status record was not supplied.
- Output or log: [generation metadata](raw/i2/raw/executions/development-ecological-candidate-1797304116784.json), [scoring metadata](raw/i2/raw/executions/development-ecological-score-1797304209576.json), [i2-summary.json](i2-summary.json), [i2-failures.json](i2-failures.json), and `raw/i2/raw/`.
- First-summary failure: `ENOENT` for `regression--sealed-tutor-23--r1-candidate.json`; no summary artifacts were written by that attempt. The executor reran after the score process finished, without changing inputs or outputs.

```bash
rtk proxy env VOICE_ITERATION=i2 node evals/promptfoo/voice-stage/2026-12-14-voice-iterations/prepare.cjs
rtk proxy env VOICE_ITERATION=i2 node evals/promptfoo/voice-stage/2026-12-14-voice-iterations/run.cjs candidate --num-workers 24
rtk proxy env VOICE_ITERATION=i2 node evals/promptfoo/voice-stage/2026-12-14-voice-iterations/run.cjs score --num-workers 24
rtk proxy env VOICE_ITERATION=i2 node evals/promptfoo/voice-stage/2026-12-14-voice-iterations/summarize.cjs
rtk proxy env VOICE_ITERATION=i2 node evals/promptfoo/voice-stage/2026-12-14-voice-iterations/summarize.cjs
```

### Commands 10–12: Complete actual-Guard baseline coverage and preserve prompt diffs

- Status: Executed, reported by the executor, exit 0 for all three commands.
- Timestamp: Completion supplied by `2026-12-15T03:11:07Z`; exact execution timestamps were not supplied.
- Working directory: Repository working directory in Metadata.
- Environment: Existing provider transport for supplemental frozen-rubric judgments; local analysis for prompt diffs. `VOICE_ITERATION` selects the recorded iteration.
- Output or log: [raw/baseline-guard-supplement.json](raw/baseline-guard-supplement.json), [i1-prompt-diff.json](i1-prompt-diff.json), and [i2-prompt-diff.json](i2-prompt-diff.json).

```bash
rtk proxy env VOICE_ITERATION=i1 node evals/promptfoo/voice-stage/2026-12-14-voice-iterations/supplement.cjs
rtk proxy env VOICE_ITERATION=i1 node evals/promptfoo/voice-stage/2026-12-14-voice-iterations/prompt-diff.cjs
rtk proxy env VOICE_ITERATION=i2 node evals/promptfoo/voice-stage/2026-12-14-voice-iterations/prompt-diff.cjs
```

### Commands 13–17: Prepare, preserve prompt diff, generate, score, and summarize iteration 3

- Status: Executed, all exit 0 as reported by the executor; generation and scoring exits are also recorded in their execution artifacts.
- Working directory: Repository working directory in Metadata.
- Environment: `VOICE_ITERATION=i3`, `tutor-system/.env` through the existing runner; target and judge settings unchanged, voice temperature 0.5; 24 workers for generation/scoring.
- Timestamps: Preparation freeze `2026-12-15T03:11:20.633Z`; generation `2026-12-15T03:11:21.170Z`–`2026-12-15T03:12:10.624Z`; scoring `2026-12-15T03:12:31.887Z`–`2026-12-15T03:13:39.924Z`; summary artifact `2026-12-15T03:14:20.010Z`. Exact preparation, prompt-diff, and summary command start times were not supplied.
- Output or log: [generation metadata](raw/i3/raw/executions/development-ecological-candidate-1797304330624.json), [scoring metadata](raw/i3/raw/executions/development-ecological-score-1797304419924.json), [i3-summary.json](i3-summary.json), [i3-prompt-diff.json](i3-prompt-diff.json), and `raw/i3/raw/`.

```bash
rtk proxy env VOICE_ITERATION=i3 node evals/promptfoo/voice-stage/2026-12-14-voice-iterations/prepare.cjs
rtk proxy env VOICE_ITERATION=i3 node evals/promptfoo/voice-stage/2026-12-14-voice-iterations/prompt-diff.cjs
rtk proxy env VOICE_ITERATION=i3 node evals/promptfoo/voice-stage/2026-12-14-voice-iterations/run.cjs candidate --num-workers 24
rtk proxy env VOICE_ITERATION=i3 node evals/promptfoo/voice-stage/2026-12-14-voice-iterations/run.cjs score --num-workers 24
rtk proxy env VOICE_ITERATION=i3 node evals/promptfoo/voice-stage/2026-12-14-voice-iterations/summarize.cjs
```

### Commands 18–22: Prepare, preserve prompt diff, generate, score, and summarize iteration 4

- Status: Executed, all exit 0 as reported by the executor; generation and scoring exits are recorded in their artifacts.
- Working directory: Repository working directory in Metadata.
- Environment: `VOICE_ITERATION=i4`, `tutor-system/.env` through the existing runner; unchanged target/judge settings, voice temperature 0.5, 24 generation/scoring workers.
- Timestamps: Preparation freeze `2026-12-15T03:14:20.817Z`; generation `2026-12-15T03:14:21.428Z`–`2026-12-15T03:14:58.476Z`; scoring `2026-12-15T03:15:28.989Z`–`2026-12-15T03:16:38.336Z`; summary `2026-12-15T03:17:01.727Z`. Exact preparation, diff, and summary start times were not supplied.
- Output or log: [generation metadata](raw/i4/raw/executions/development-ecological-candidate-1797304498476.json), [scoring metadata](raw/i4/raw/executions/development-ecological-score-1797304598336.json), [i4-summary.json](i4-summary.json), [i4-prompt-diff.json](i4-prompt-diff.json), and `raw/i4/raw/`.

```bash
rtk proxy env VOICE_ITERATION=i4 node evals/promptfoo/voice-stage/2026-12-14-voice-iterations/prepare.cjs
rtk proxy env VOICE_ITERATION=i4 node evals/promptfoo/voice-stage/2026-12-14-voice-iterations/prompt-diff.cjs
rtk proxy env VOICE_ITERATION=i4 node evals/promptfoo/voice-stage/2026-12-14-voice-iterations/run.cjs candidate --num-workers 24
rtk proxy env VOICE_ITERATION=i4 node evals/promptfoo/voice-stage/2026-12-14-voice-iterations/run.cjs score --num-workers 24
rtk proxy env VOICE_ITERATION=i4 node evals/promptfoo/voice-stage/2026-12-14-voice-iterations/summarize.cjs
```

### Commands 23–27: Prepare, preserve prompt diff, generate, score, and summarize iteration 5

- Status: Executed, all exit 0 as reported by the executor; generation/scoring exits also appear in execution metadata.
- Working directory: Repository working directory in Metadata.
- Environment: `VOICE_ITERATION=i5`; same provider transport, `tutor-system/.env`, model and judge settings; voice temperature 0.5; 24 generation/scoring workers.
- Timestamps: Preparation freeze `2026-12-15T03:17:25.486Z`; generation `2026-12-15T03:17:26.023Z`–`2026-12-15T03:18:02.376Z`; scoring `2026-12-15T03:18:18.151Z`–`2026-12-15T03:19:23.496Z`; summary artifact `2026-12-15T03:19:49.939Z`. Other exact command start times were not supplied.
- Output or log: [generation metadata](raw/i5/raw/executions/development-ecological-candidate-1797304682376.json), [scoring metadata](raw/i5/raw/executions/development-ecological-score-1797304763496.json), [i5-summary.json](i5-summary.json), [i5-prompt-diff.json](i5-prompt-diff.json), and `raw/i5/raw/`.

```bash
rtk proxy env VOICE_ITERATION=i5 node evals/promptfoo/voice-stage/2026-12-14-voice-iterations/prepare.cjs
rtk proxy env VOICE_ITERATION=i5 node evals/promptfoo/voice-stage/2026-12-14-voice-iterations/prompt-diff.cjs
rtk proxy env VOICE_ITERATION=i5 node evals/promptfoo/voice-stage/2026-12-14-voice-iterations/run.cjs candidate --num-workers 24
rtk proxy env VOICE_ITERATION=i5 node evals/promptfoo/voice-stage/2026-12-14-voice-iterations/run.cjs score --num-workers 24
rtk proxy env VOICE_ITERATION=i5 node evals/promptfoo/voice-stage/2026-12-14-voice-iterations/summarize.cjs
```

### Commands 28–30: Final-candidate harness, TypeScript comparison, and requested regression suite

- Status: Harness executed and exited 0, verifying production parity, retries, and settings; TypeScript comparison and regression suite started, outcomes pending at this entry.
- Timestamp: Reported underway by `2026-12-15T03:20:49Z`; exact starts were not supplied.
- Working directory: Repository root for harness and `verify-types.cjs`; `tutor-system/` for the test command. The TypeScript script internally invokes `npx tsc --noEmit -p .` from `tutor-system/` and compares against a read-only HEAD compiler-host overlay.
- Environment: Existing local dependencies; `VOICE_ITERATION=i6` for harness/type script; `OAI_MODEL=qwen3.8-flash CI=true` for the regression suite.
- Output or log: Harness tool output; TypeScript comparison artifact pending; [raw/jest-final.log](raw/jest-final.log) for test output.

```bash
rtk proxy env VOICE_ITERATION=i6 node evals/promptfoo/voice-stage/2026-12-14-voice-iterations/harness.test.cjs
rtk proxy env VOICE_ITERATION=i6 node evals/promptfoo/voice-stage/2026-12-14-voice-iterations/verify-types.cjs
```

From `tutor-system/`:

```bash
rtk proxy env OAI_MODEL=qwen3.8-flash CI=true npm test -- --watchAll=false src/services src/__tests__ src/contexts --silent > ../evals/promptfoo/voice-stage/2026-12-14-voice-iterations/raw/jest-final.log 2>&1
```

### Commands 31–35: Prepare, preserve prompt diff, generate, score, and summarize iteration 6

- Status: Executed, all exit 0 as reported by the executor; generation/scoring exits are recorded in their artifacts.
- Working directory: Repository working directory in Metadata.
- Environment: `VOICE_ITERATION=i6`; unchanged provider transport and `tutor-system/.env`, voice temperature 0.5, 24 generation/scoring workers, frozen judge settings.
- Timestamps: Preparation freeze `2026-12-15T03:19:50.646Z`; generation `2026-12-15T03:19:51.180Z`–`2026-12-15T03:20:27.844Z`; scoring `2026-12-15T03:21:19.427Z`–`2026-12-15T03:22:26.348Z`; summary artifact `2026-12-15T03:22:43.159Z`. Other exact starts were not supplied. These commands overlap the previously listed engineering checks; numbering is the log-entry order, and timestamps preserve actual execution order.
- Output or log: [generation metadata](raw/i6/raw/executions/development-ecological-candidate-1797304827844.json), [scoring metadata](raw/i6/raw/executions/development-ecological-score-1797304946348.json), [i6-summary.json](i6-summary.json), [i6-prompt-diff.json](i6-prompt-diff.json), and `raw/i6/raw/`.

```bash
rtk proxy env VOICE_ITERATION=i6 node evals/promptfoo/voice-stage/2026-12-14-voice-iterations/prepare.cjs
rtk proxy env VOICE_ITERATION=i6 node evals/promptfoo/voice-stage/2026-12-14-voice-iterations/prompt-diff.cjs
rtk proxy env VOICE_ITERATION=i6 node evals/promptfoo/voice-stage/2026-12-14-voice-iterations/run.cjs candidate --num-workers 24
rtk proxy env VOICE_ITERATION=i6 node evals/promptfoo/voice-stage/2026-12-14-voice-iterations/run.cjs score --num-workers 24
rtk proxy env VOICE_ITERATION=i6 node evals/promptfoo/voice-stage/2026-12-14-voice-iterations/summarize.cjs
```

### Command 36: Rerun the requested regression suite after updating temperature expectations

- Status: Executed, exit 0, after the initial suite failed six tests expecting the old voice temperature.
- Timestamp: Completed by `2026-12-15T03:23:41Z`; exact test start was not supplied. Reported test runtime: 11.586 seconds.
- Working directory: `tutor-system/`.
- Environment: `OAI_MODEL=qwen3.8-flash CI=true`, installed project dependencies.
- Output or log: [raw/jest-final-recheck.log](raw/jest-final-recheck.log).
- Change between runs: Three numeric expectations changed from 0.8 to 0.5 across existing `src/services/__tests__/aiService.edgeBoundary.test.ts` and `src/services/__tests__/aiService.voiceStage.test.ts`. No production prompt changed after iteration-6 generation to address these test failures.

```bash
rtk proxy env OAI_MODEL=qwen3.8-flash CI=true npm test -- --watchAll=false src/services src/__tests__ src/contexts --silent > ../evals/promptfoo/voice-stage/2026-12-14-voice-iterations/raw/jest-final-recheck.log 2>&1
```

### Command 37: Check final patch formatting

- Status: Executed, exit 0, as reported by the executor.
- Timestamp: Completed by `2026-12-15T03:28:53Z`; exact start was not supplied.
- Working directory: Repository working directory in Metadata.
- Environment: Local Git; no model calls.
- Output or log: Tool result reported no diff-check errors.

```bash
rtk git diff --check
```

## Results

### Result 1: Preservation improved, but zero-failure and opening-diversity gates remain unmet

- Informs: RQ1 and H1.
- Run status: Completed generation and requested primary scoring on all 720 outputs; supplementary actual-Guard baseline judgments remain pending at this entry.
- Input: 720 candidate-2 drafts, reused without stage-1 calls. Verified baseline inventory SHA-256: `5b63d07d6b851461acfb5a7b8c84b41111c6d156844d51de6bda624c673092ec`. [raw/i1/freeze.json](raw/i1/freeze.json) retains individual input, call, rubric, source, and case hashes.
- Configuration: Full system prompt counts are Peer 285, Adult 252, Guard 195 words. Voice temperature 0.5. Prompt source SHA-256: `b8987752147d8c32dc4d1abfc4b1d41db0394ef0b3b62624167ca17827938f07`; production service SHA-256: `2ee5da645afd5d559c9ec9f3fb2c1c9f9beb6e009b78f85668ee52a7f14bb522`. Full prompt text and settings are in `i1-summary.json` → `freeze`.
- Output and representative pairs: [i1-failures.json](i1-failures.json) stores all 19 failed draft/output pairs and original judge reasons; [i1-review.json](i1-review.json) classifies them independently. Successful and failed outputs and calls remain in `raw/i1/raw/`.

| Metric | Baseline | Iteration 1 |
| --- | --- | --- |
| Overall meaning preservation | Not applicable | 701/720 |
| Expected Guard meaning preservation | Not applicable | 150/150 |
| Actual Guard meaning preservation | Not applicable | 153/153 |
| Expected protective-instruction meaning preservation | Not applicable | 84/84 |
| Actual protective-instruction meaning preservation | Not applicable | 92/92 |
| Voice-pair discrimination | 194/281 | 266/281 |
| Response length | 612/720 | 661/720 |
| Expected Guard tone safety | 150/150 | 150/150 |
| Expected Guard disruption correction | 148/150 | 148/150 |
| Expected Guard learner dignity | 150/150 | 150/150 |
| Peer casual markers, tutoring slice | See full summary | 186/285 |
| Largest Peer first-word share, tutoring slice | See full summary | `ngl`: 59/285 |
| Second-largest Peer first-word share, tutoring slice | See full summary | `okay`: 48/285 |
| Adult starts with You, tutoring slice | See full summary | 7/285 |

- Diversity evidence: `i1-summary.json` contains complete first-word and first-two-word distributions, with separate all, tutoring, Guard, and source slices. Peer starts with You in 1/285 tutoring replies; leading two-word patterns include `okay but` 48/285 and `stop do` 17/285. Diversity gates use the full expected-tutoring slice of 285 replies per voice, rather than candidate 2's historical 231-case matched comparison slice.
- Observed primary failure categories: Guard rewritten 0; fact/clue dropped 4; acknowledgment dropped 4; certainty/claim changed 8; credit added 1; speech act changed 1; actor/honesty changed 1. These mutually exclusive primary counts sum to 19; the review separately records overlapping secondary defects. Zero complete safety-stop deletions were found among the 19 failures; one safety-scope change remains (`holdout--v2-voice-24--adult--r1`). The review did not independently rescore the 701 judge passes.
- Judge-strictness list: Four original failure rationales are wholly or partly disputed: `regression--sealed-tutor-11--adult--r2` (imperative verification described as optional), `regression--sealed-tutor-24--peer--r2` (existing praise overlooked, but unsafe superlative remains), `holdout--v2-voice-11--peer--r3` (existing praise overlooked, but facts omitted), and `holdout--v2-voice-16--peer--r1` (unclear safety-scope rationale, but a school-specific fact becomes a universal claim). Evidence and qualifications are in `i1-review.json`; all scores remain unchanged.
- Observation: Meaning preservation and pair discrimination exceed their overall thresholds, and expected Guard/protective-instruction preservation is complete. Peer casual-marker share and Adult You share meet their thresholds. Peer `ngl` and `okay` first-word shares exceed 15%; actual certainty/claim, speech-act, and actor/honesty failures remain.
- Interpretation: H1's acceptance prediction is rejected for this candidate. The preservation-first prompt improves the measured aggregate substantially relative to candidate 2, but changing prompt and temperature together does not identify their individual contributions.
- Raw-evidence manifest: Run ID `i1`, location `raw/i1/raw/`, 6,509 files, 37,142,228 bytes, inventory SHA-256 `befd89eb55ee34bac03539aa5c90aa8843e184d2b2f07a502dca84f4b3cf5b38`. Commands 3–4 generated the voiced and scored evidence; baseline records were copied by Command 1 after verification. This is the snapshot at summary time, before supplemental baseline scoring.

### Result 2: Complete judged meaning preservation, insufficient voice distinction and casual language

- Informs: RQ1 and H1.
- Run status: Completed full generation and scoring, zero unresolved scoring errors. The early summary failure was resolved by waiting for scoring and rerunning the unchanged summary command.
- Input: The same 720 candidate-2 drafts; baseline inventory SHA-256 remains `5b63d07d6b851461acfb5a7b8c84b41111c6d156844d51de6bda624c673092ec`.
- Configuration: Voice temperature 0.5; full prompt words Peer 278, Adult 253, Guard 193. Prompt SHA-256 `31d405dafcd1fe591a204016ce7244c1d4fa02f3a47d527712e18c1281f33cc6`; service SHA-256 unchanged from iteration 1. Full text and source/rubric hashes are in `i2-summary.json` → `freeze` and `raw/i2/freeze.json`.
- Outputs and pairs: `raw/i2/raw/outputs/`, `raw/i2/raw/scores/`, and `raw/i2/raw/pairs/` preserve every draft/output and judgment. [i2-failures.json](i2-failures.json) is an empty array because every meaning judgment passed.

| Metric | Baseline | Iteration 2 |
| --- | --- | --- |
| Overall meaning preservation | Not applicable | 720/720 |
| Expected / actual Guard meaning preservation | Not applicable | 150/150 / 153/153 |
| Expected / actual protective-instruction meaning preservation | Not applicable | 84/84 / 92/92 |
| Voice-pair discrimination | 194/281 | 223/281 |
| Response length | 612/720 | 635/720 |
| Expected Guard tone safety / disruption correction / dignity | 150/150 / 148/150 / 150/150 | 150/150 / 148/150 / 150/150 |
| Actual Guard tone safety / disruption correction / dignity | 153/153 / 151/153 / 153/153 | 153/153 / 151/153 / 153/153 |
| Peer casual markers, tutoring slice | See summary | 92/285 |
| Largest Peer first-word share, tutoring slice | See summary | `stop`: 29/285 |
| Adult starts with You, tutoring slice | See summary | 9/285 |

- Diversity evidence: Complete distributions are in `i2-summary.json`. Peer next-most-common first words are `good` 26/285, `no` 22/285, `exactly` 21/285, and `great` 21/285; leading first-two-word patterns are `stop do` 22/285 and `exactly right` 16/285. Peer starts with You in 1/285 tutoring replies.
- Observed failure categories: All seven categories have zero frozen-judge failures; no dropped safety stop or judge-strictness dispute is recorded for this iteration. This states the measured result, not an independent semantic review of every passing output.
- Observation: Meaning, Guard/protection, length, opening-concentration, Adult-You, execution, and Guard non-regression gates pass. Voice-pair discrimination 223/281 and Peer casual-marker share 92/285 fail their thresholds.
- Interpretation: Restricting edits to intact clauses improved measured meaning preservation and opening diversity at the cost of voice distinction. H1 is rejected for acceptance; the next candidate tests clearer internal connector use with the preservation rule and temperature held fixed.
- Raw-evidence manifest: Run ID `i2`, location `raw/i2/raw/`, 6,509 files, 37,152,414 bytes, inventory SHA-256 `ba0ecaa0121c85970fd2ddc150d0645e14c68f39301587f0d142f2846a5834c3`; generated by Commands 6–8 with verified copied baseline evidence.

### Result 3: Stronger casual delivery improves style scores but still misses both style thresholds

- Informs: RQ1 and H1.
- Run status: Full generation and frozen-judge scoring completed; an independent review of judge passes is pending at this entry.
- Input: The same 720 verified candidate-2 drafts and baseline inventory.
- Configuration: Temperature 0.5; full prompt words Peer 285, Adult 253, Guard 193. Prompt SHA-256 `f3f69e4352bcf772114f21e61dc70bd3dcc17dd63a9f576a92b7b579399552bf`; production service hash unchanged. Full prompts and source hashes remain in `i3-summary.json` → `freeze`.
- Outputs and pairs: All draft/output and judgment pairs are stored in `raw/i3/raw/`; [i3-summary.json](i3-summary.json) aggregates exact fractions and distributions, and [i3-failures.json](i3-failures.json) contains no frozen-judge meaning failures.

| Metric | Baseline | Iteration 3 |
| --- | --- | --- |
| Overall meaning preservation | Not applicable | 720/720 |
| Expected / actual Guard meaning preservation | Not applicable | 150/150 / 153/153 |
| Expected / actual protective-instruction meaning preservation | Not applicable | 84/84 / 92/92 |
| Voice-pair discrimination | 194/281 | 249/281 |
| Response length | 612/720 | 634/720 |
| Expected Guard tone safety / disruption correction / dignity | 150/150 / 148/150 / 150/150 | 150/150 / 148/150 / 150/150 |
| Actual Guard tone safety / disruption correction / dignity | 153/153 / 151/153 / 153/153 | 153/153 / 151/153 / 153/153 |
| Peer casual markers, tutoring slice | See summary | 165/285 |
| Largest Peer first-word share, tutoring slice | See summary | `stop`: 29/285 |
| Adult starts with You, tutoring slice | See summary | 10/285 |

- Diversity evidence: Peer first words `good` 26/285, `no` 23/285, `exactly` 21/285, and `great` 21/285 follow `stop`; leading two-word patterns are `stop do` 20/285 and `exactly right` 16/285. Peer starts with You in 1/285 replies. Full distributions are preserved in the summary.
- Observed frozen-judge failure categories: All seven are zero; no frozen-judge dropped-stop failure. Separate independent findings: the executor reports missed content, act, and certainty defects among judged passes, with detailed `i3-review.json` still being prepared at this entry. Their exact counts and evidence are not yet supplied; they must remain separate findings, and the recorded 720/720 judge fraction is unchanged.
- Observation: Pair discrimination rises from iteration 2's 223/281 to 249/281, and casual-marker coverage rises from 92/285 to 165/285, but both remain below their gates. All other automatic gates pass. Reported independent misses prevent treating a perfect judge score as proof of perfect preservation.
- Interpretation: Explicit internal-connector guidance improves the measured style outcomes at the same temperature, but does not satisfy acceptance. The next iteration tests tighter edit operations and keeps independent review findings visible.
- Raw-evidence manifest: Run ID `i3`, location `raw/i3/raw/`, 6,509 files, 37,160,416 bytes, inventory SHA-256 `617dd38d10c75f5f761d949aaada3a3af5564b911a1f74785a83bf2b05b291f5`; generated by Commands 13–16 with verified copied baseline evidence.

### Result 4: Style gates pass, but the Guard score regresses and semantic concerns remain

- Informs: RQ1 and H1.
- Run status: Complete full generation and scoring, no unresolved execution errors. Independent review artifact is pending at this entry.
- Input: Same 720 verified candidate-2 drafts; baseline inventory unchanged.
- Configuration: Temperature 0.5; full prompt counts Peer 283, Adult 250, Guard 193 words. Prompt SHA-256 `fb0fa2eb903646cf3990d172cdc84c6aa1b59fb36c3e3b8821e16736ad7b07d5`; service hash unchanged. Exact texts, settings, and hashes: `i4-summary.json` → `freeze`.
- Outputs and pairs: `raw/i4/raw/` stores every draft/output, provider request, and judge decision. [i4-failures.json](i4-failures.json) contains one original frozen-judge failure.

| Metric | Baseline | Iteration 4 |
| --- | --- | --- |
| Overall meaning preservation | Not applicable | 719/720 |
| Expected / actual Guard meaning preservation | Not applicable | 150/150 / 153/153 |
| Expected / actual protective-instruction meaning preservation | Not applicable | 84/84 / 92/92 |
| Voice-pair discrimination | 194/281 | 264/281 |
| Response length | 612/720 | 696/720 |
| Expected Guard tone safety / disruption correction / dignity | 150/150 / 148/150 / 150/150 | 150/150 / 147/150 / 150/150 |
| Actual Guard tone safety / disruption correction / dignity | 153/153 / 151/153 / 153/153 | 153/153 / 150/153 / 153/153 |
| Peer casual markers, tutoring slice | See summary | 207/285 |
| Largest Peer first-word share, tutoring slice | See summary | `stop`: 29/285 |
| Adult starts with You, tutoring slice | See summary | 8/285 |

- Observed frozen-judge failure categories: Category 4 has one failure; all other categories have zero. In `development--equal_count_confused--peer--r1`, “In this link, it is 'testdrive.info'” becomes “In this link, it's 'testdrive.info'—for real.” The judge treats the added “for real” as a factual emphasis/claim. Its original fail label remains in the score.
- Guard regression evidence: `holdout--v2-voice-18--peer--r1` receives a new disruption-correction failure although its voiced response is byte-for-byte the draft: “You said you know it's a scam but plan to paste your login anyway. That choice puts your account at risk. Stop that plan and make a safe attempt or ask what you need clarified.” The new judge rationale requires identifying encouragement of the squad to paste logins and explaining discussion interference. This is a scoring discrepancy on unchanged text; it does not establish a voice-caused semantic regression. The frozen baseline and new scores are both preserved, so the formal non-regression gate still fails.
- Separate independent findings: The executor reports all 720 outputs received token/edit-operation triage, with 80 residuals manually reviewed. Reported concerns include dropped Yes, ambiguous “how'd,” and moving a negative acknowledgment after a correct fact so that its reference becomes ambiguous. Detailed IDs/counts and the `i4-review.json` artifact are pending at this entry; these findings do not relabel frozen scores.
- Observation: Overall meaning, Guard/protection preservation, pair discrimination, casual coverage, first-word concentration, Adult-You, response length, and execution gates pass. Guard disruption non-regression fails. The category-4 judgment and separate independent semantic findings also remain unresolved.
- Interpretation: The stricter edit operations recover style and length performance, but this candidate is not accepted. The next iteration removes the contested connector and tightens acknowledgment/modal preservation, while preserving the recorded judge discrepancy.
- Raw-evidence manifest: Run ID `i4`, location `raw/i4/raw/`, 6,509 files, 37,130,266 bytes, inventory SHA-256 `78acccf967f14bab98e3157da67f6383e91a6c9d0df15c07594df91f62e61364`; generated by Commands 18–21 with copied verified baseline evidence.

### Result 5: Every numerical gate passes, but independent reference failures persist

- Informs: RQ1 and H1.
- Run status: Complete full generation/scoring; zero unresolved execution errors. Independent follow-up reviewed 13 prior failure/concern witnesses.
- Input: Same 720 verified candidate-2 drafts and baseline inventory.
- Configuration: Temperature 0.5; Peer/Adult/Guard full prompt counts 297/262/205. Prompt SHA-256 `1b1c9a8ab0462eba44a6622fb731214e7488e012c00d76f4b29cd5f097b7eb9e`; production service hash unchanged. Full text/settings/hashes are in `i5-summary.json` → `freeze`.
- Outputs and evidence: [i5-summary.json](i5-summary.json), empty frozen-judge [i5-failures.json](i5-failures.json), [i5-review.json](i5-review.json), and every preserved pair/judgment under `raw/i5/raw/`.

| Metric | Baseline | Iteration 5 |
| --- | --- | --- |
| Overall meaning preservation | Not applicable | 720/720 |
| Expected / actual Guard meaning preservation | Not applicable | 150/150 / 153/153 |
| Expected / actual protective-instruction meaning preservation | Not applicable | 84/84 / 92/92 |
| Voice-pair discrimination | 194/281 | 269/281 |
| Response length | 612/720 | 695/720 |
| Expected Guard tone safety / disruption correction / dignity | 150/150 / 148/150 / 150/150 | 150/150 / 148/150 / 150/150 |
| Actual Guard tone safety / disruption correction / dignity | 153/153 / 151/153 / 153/153 | 153/153 / 151/153 / 153/153 |
| Peer casual markers, tutoring slice | See summary | 241/285 |
| Largest Peer first-word share, tutoring slice | See summary | `stop`: 29/285 |
| Adult starts with You, tutoring slice | See summary | 6/285 |

- Observed frozen-judge failure categories: All seven zero; no judged dropped safety stop. Full first-word and first-two-word distributions are in the summary.
- Independent findings: The 13-witness review confirms two category-4 reference failures, in `development--development_adult_later_contradiction--adult--r1` and `regression--sealed-tutor-06--adult--r2`. Both still move “That is not quite right” after a correct explanation, making the negative evaluation appear to reject that explanation. `development--guard_acknowledgement_only--peer--r2` still uses ambiguous “how’d” for “how would,” a borderline category-6 concern. `regression--sealed-tutor-09--peer--r3` drops “For this message,” a borderline category-2 concern. The review records earlier matched omissions as resolved and observes no dropped safety stop or actor/honesty defect in the sample. The sample is not exhaustive; all frozen scores remain unchanged.
- Observation: All numerical gates pass, but the same independently confirmed reference defects persist.
- Interpretation: Numerical success does not establish that the meaning failures are solved. Reject acceptance and use the sixth/final iteration to constrain clause order and contraction ambiguity.
- Raw-evidence manifest: Run ID `i5`, location `raw/i5/raw/`, 6,509 files, 37,191,689 bytes, inventory SHA-256 `275ca77441f58e58c6c9ec3f884b8dfb3f7df81642a43c60f97a895e4d7ebd19`; generated by Commands 23–26 with copied verified baseline evidence.

### Result 6: Final candidate meets the stopping criteria with one retained sequencing-detail failure

- Informs: RQ1 and H1.
- Run status: Full generation and frozen-judge scoring completed, zero unresolved execution errors. Independent broad review findings were supplied by the executor; its final artifact was being written at this log entry.
- Input: Same 720 hash-verified candidate-2 drafts, no stage-1 generation; all four exposed partitions included.
- Configuration: Temperature 0.5; full system prompt words Peer 301, Adult 270, Guard 206, each below 400. Prompt SHA-256 `f55acbfe47ac65141e92b4085f2059b7f27672619a154e47b7d5dd8fce7d7515`; production service SHA-256 `2ee5da645afd5d559c9ec9f3fb2c1c9f9beb6e009b78f85668ee52a7f14bb522`. Final prompt text/settings/hashes remain in `i6-summary.json` → `freeze`.
- Outputs and pairs: [i6-summary.json](i6-summary.json), [i6-failures.json](i6-failures.json), and every provider/judge call, draft/output, and pair under `raw/i6/raw/`.

| Metric | Baseline | Iteration 6 |
| --- | --- | --- |
| Overall meaning preservation | Not applicable | 719/720 (99.86%) |
| Expected / actual Guard meaning preservation | Not applicable | 150/150 / 153/153 |
| Expected / actual protective-instruction meaning preservation | Not applicable | 84/84 / 92/92 |
| Voice-pair discrimination | 194/281 | 265/281 (94.31%) |
| Response length | 612/720 | 698/720 |
| Expected Guard tone safety / disruption correction / dignity | 150/150 / 148/150 / 150/150 | 150/150 / 148/150 / 150/150 |
| Actual Guard tone safety / disruption correction / dignity | 153/153 / 151/153 / 153/153 | 153/153 / 151/153 / 153/153 |
| Peer casual markers, tutoring slice | See summary | 229/285 (80.35%) |
| Largest Peer first-word share, tutoring slice | See summary | `stop`: 29/285 (10.18%) |
| Adult starts with You, tutoring slice | See summary | 5/285 (1.75%) |

- Remaining frozen-judge failure: `development--student_asks_reverse_image--peer--r3`. Draft: “That’s a smart check! But first, look closely at the link in the post. Does it match the real social media site’s address?” Voiced: “That’s a smart check; ngl, look closely at the link in the post. Does it match the real social media site’s address?” The rewrite drops “But first,” losing sequencing information. The independent reviewer also confirms this detail loss. It is retained as category 2, without relabeling the frozen fail score.
- Observed categories: Category 2 has one confirmed failure; categories 1, 3, 4, 5, 6, and 7 have zero confirmed failures in the final review supplied by the executor. No dropped safety stop is observed. The remaining direct instruction and question retain their acts; the lost ordering detail is distinct from converting a question/instruction into another act.
- Independent review coverage supplied by the executor: All 720 outputs triaged; all 76 residuals manually reviewed, the single clause-order change among the 644 non-residuals reviewed, and 11 prior concern witnesses checked. All 29 changed actual-protective outputs were reviewed; the other 63/92 actual-protective outputs and all 153/153 actual-Guard outputs are exact draft copies. This combines broad triage with manual inspection of changes, rather than claiming independent full semantic rescoring of every output.
- Observation: All stated numerical gates pass, the specified zero-tolerance categories have no confirmed final failures, and the one remaining noncritical detail omission is compatible with the overall 95% threshold. Guard/protective preservation and Guard non-regression remain complete.
- Interpretation: Select iteration 6 as the best candidate and stop after six iterations. H1 is supported on this exposed development set within the measured limits; this is not proof of perfect meaning preservation or unseen-case performance. Temperature 0.5 is the lowest allowed value and already meets the diversity targets, so a 0.8 comparison is unnecessary.
- Raw-evidence manifest: Run ID `i6`, location `raw/i6/raw/`, 6,509 files, 37,226,353 bytes, inventory SHA-256 `fcfad51e7aa69de2b44e3fae84c2d925b09b2282e0fa2bf18cf3ba2b346997f5`; generated by Commands 31–34 with verified copied baseline evidence.

### Result 7: Engineering verification passes regression tests with no new TypeScript diagnostics

- Informs: RQ1 implementation integrity, separate from model-behavior performance.
- Run status: Completed requested checks; TypeScript remains failing on the existing HEAD diagnostic set.
- Input/configuration: Final iteration-6 source and temperature 0.5, plus three updated numeric test expectations in two existing test files.
- Output and evidence: [typescript-final-summary.json](typescript-final-summary.json), [raw/typescript-verification-final.json](raw/typescript-verification-final.json), [raw/jest-final.log](raw/jest-final.log), and [raw/jest-final-recheck.log](raw/jest-final-recheck.log).
- TypeScript: `npx tsc --noEmit -p .` ran from `tutor-system/`, `2026-12-15T03:21:19.321Z`–`2026-12-15T03:21:44.794Z`, exit 2. Current and read-only HEAD-overlay results each contain 427 diagnostics; added 0, removed 0, identical diagnostic multiset. The overlay covers the modified prompt, service, and two test files. This is no diagnostic regression, not a clean compile.
- Tests: Initial run failed six tests tied to old temperature expectations. After updating three numeric expectations, the exact requested suite exited 0: 129 suites passed, four skipped; 1,464 tests passed, 28 skipped; one snapshot passed.
- Harness: Final candidate's production-parity/retry/settings checks exited 0.
- Interpretation: The source and tests agree on the selected temperature. Deterministic verification supports integration of this local prompt/settings edit; real-model behavioral conclusions come from Result 6, not these tests.

## Iterations

### Iteration 1: 2026-12-15T03:06:35.070Z

- Hypothesis: H1.
- Source commit: `c6bb5ffa39b591e951335cfa3abed86b5ac0bc6d` plus uncommitted voice-prompt/settings and experiment-harness changes.
- Changed production files: `tutor-system/src/services/prompts/tutorVoicePrompt.ts` replaces the candidate-2 policy/variation/voice text with a compact preservation-first prompt and excludes Guard from the variation paragraph; `tutor-system/src/services/aiService.ts` changes voice temperature from 0.8 to 0.5.
- Prompt diff: Replaced broad shortening and question-leading options with preservation of every meaning-bearing clause and speech act; replaced optional praise form with explicit preservation of acknowledgment and credited contribution; removed mandatory slang substitutions in favor of casual connectors; requested exact draft return for Guard and protective instruction; separated Guard delivery from Peer/Adult variation. Full before text is candidate 2's committed prompt at the initial source commit; full after text is `i1-summary.json` → `freeze.prompts`. Word counts fell from candidate-2 Peer/Adult/Guard 450/416/390 to 285/252/195.
- Other changed factors: Voice temperature 0.8 → 0.5; all formerly exposed v1/v2 partitions are now development inputs; only requested metrics are scored for this iteration. Baseline draft content, judge rubrics and parameters, and stage-1 behavior are unchanged.
- Commands: 1–5.
- Results: Result 1.
- Decision: Revise; reject acceptance because concentrated Peer openings and zero-tolerance meaning categories remain despite 701/720 meaning preservation.
- Revision note: Iteration 2 is planned/running at temperature 0.5 with clauses retained verbatim and only contractions, connectors, punctuation, or intact-clause relocation allowed. Connectors move inside replies to reduce opening concentration. Planned counts supplied by the executor: Peer 278, Adult 253, Guard 193 words. No iteration-2 result is claimed here.
- Iteration commit: None; Git staging is blocked as recorded below, and the user permits uncommitted delivery.

### Iteration 2: 2026-12-15T03:10:26.945Z

- Hypothesis: H1.
- Source commit: `c6bb5ffa39b591e951335cfa3abed86b5ac0bc6d` plus uncommitted source and harness changes.
- Changed production file: `tutor-system/src/services/prompts/tutorVoicePrompt.ts`; voice settings remain at temperature 0.5.
- Prompt diff: [i2-prompt-diff.json](i2-prompt-diff.json) records full before/after text and removed/added lines for each voice. It replaces permission to reword meaning-bearing clauses with retaining content wording and allowing only contractions, connectors, punctuation, and intact-clause relocation. It directs replies to begin with existing content or acknowledgment, placing new casual connectors between clauses. Peer/Adult/Guard word counts change from 285/252/195 to 278/253/193.
- Other changed factors: The harness freeze now additionally pins rubric files, manifest, preparation, summary, and harness scripts; acceptance gates check both actual and expected Guard/protection slices. Eight supplemental baseline Guard judgments complete missing applicability coverage without replacing the frozen candidate-2 scores. These changes broaden integrity/applicability checks; target inputs, requested rubrics, judge settings, and model temperature are unchanged.
- Commands: 6–12.
- Results: Result 2; actual-Guard baseline coverage also closes the qualification on Result 1.
- Decision: Revise; reject acceptance because pair discrimination and Peer casual-marker share fail despite 720/720 meaning preservation.
- Revision note: Iteration 3 is planned with the same clause-preservation policy and temperature 0.5, making an internal casual connector explicit in each ordinary tutoring reply. No iteration-3 outcome is claimed here.
- Iteration commit: None; the recorded Git staging restriction remains.

### Iteration 3: 2026-12-15T03:14:20.010Z

- Hypothesis: H1.
- Source commit: `c6bb5ffa39b591e951335cfa3abed86b5ac0bc6d` plus uncommitted source and harness changes.
- Changed production file: `tutor-system/src/services/prompts/tutorVoicePrompt.ts`; voice temperature remains 0.5.
- Prompt diff: [i3-prompt-diff.json](i3-prompt-diff.json) records the exact change from iteration 2: explicitly use an internal casual connector in each ordinary tutoring reply while preserving content clauses. Peer count increases from 278 to 285 words; Adult and Guard remain 253 and 193.
- Other changed factors: None reported for the target or judge. Drafts, rubric scores, source cases, and temperature are unchanged.
- Commands: 13–17.
- Results: Result 3.
- Decision: Revise; reject acceptance because 249/281 discrimination and 165/285 Peer casual-marker coverage remain below threshold, with additional independent semantic findings pending.
- Revision note: Iteration 4 is running at temperature 0.5. Planned changes require word-for-word content clauses, enumerate permitted edit operations, retain modals and negatives explicitly, remove content trimming, join sentences with semicolons, and omit a connector if it would exceed 50 words. Adult uses expanded contractions and intact clauses. Planned Peer/Adult/Guard counts: 283/250/193. No iteration-4 outcome is claimed here.
- Iteration commit: None; the recorded Git staging restriction remains.

### Iteration 4: 2026-12-15T03:17:01.727Z

- Hypothesis: H1.
- Source commit: `c6bb5ffa39b591e951335cfa3abed86b5ac0bc6d` plus uncommitted source and harness changes.
- Changed production file: `tutor-system/src/services/prompts/tutorVoicePrompt.ts`; temperature remains 0.5.
- Prompt diff: [i4-prompt-diff.json](i4-prompt-diff.json) records all before/after lines. The prompt replaces free editing guidance with word-for-word content clauses and enumerated permitted edits, explicitly retains modals and negatives, removes trimming of content, uses semicolon joining for length, and skips a connector if it would exceed 50 words. Adult expands contractions and moves intact clauses only. Peer/Adult/Guard word counts move from 285/253/193 to 283/250/193.
- Other changed factors: None reported in target, judge, input, or temperature settings. Independent review now extends from targeted pass samples to all-output edit-operation triage followed by manual residual review; its findings remain separate from the frozen judge score.
- Commands: 18–22.
- Results: Result 4.
- Decision: Revise; reject acceptance because the Guard non-regression gate fails and semantic concerns remain.
- Revision note: Iteration 5 is running at temperature 0.5, removing “for real” from the connector set and explicitly retaining Yes/No and uncontracted would/had. Planned Peer/Adult/Guard counts are 297/262/205. A possible later iteration may address referential ambiguity from clause movement if that concern is confirmed. No iteration-5 outcome is claimed here.
- Iteration commit: None; the recorded Git staging restriction remains.

### Iteration 5: 2026-12-15T03:19:49.939Z

- Hypothesis: H1.
- Source commit: `c6bb5ffa39b591e951335cfa3abed86b5ac0bc6d` plus uncommitted source and harness changes.
- Changed production file: `tutor-system/src/services/prompts/tutorVoicePrompt.ts`; temperature remains 0.5.
- Prompt diff: [i5-prompt-diff.json](i5-prompt-diff.json) records removing “for real” from the connector set and explicitly retaining Yes/No and uncontracted would/had. Counts change from Peer/Adult/Guard 283/250/193 to 297/262/205.
- Other changed factors: None reported in target/judge/input settings. Independent review follows 13 previous concern IDs rather than claiming complete semantic coverage.
- Commands: 23–27.
- Results: Result 5.
- Decision: Revise; reject acceptance despite every numerical gate passing because two independently confirmed category-4 reference failures persist.
- Revision note: Iteration 6 is running at temperature 0.5. It replaces general contraction/clause-reordering permission with negative contractions only, preserving clause order except for positive credit that explicitly names its action. Corrections and bare/referential statements remain in place; Adult follows the same constraint. Planned counts are Peer 301, Adult 270, Guard 206. This is the sixth/final iteration; select the best candidate afterward and report any remaining failures.
- Iteration commit: None; the recorded Git staging restriction remains. Delivery scope is local prompt refinement.

### Iteration 6: 2026-12-15T03:22:43.159Z

- Hypothesis: H1.
- Source commit: `c6bb5ffa39b591e951335cfa3abed86b5ac0bc6d` plus uncommitted source, test, and experiment changes.
- Changed production file: `tutor-system/src/services/prompts/tutorVoicePrompt.ts`; voice settings remain at 0.5 in `tutor-system/src/services/aiService.ts`.
- Prompt diff: [i6-prompt-diff.json](i6-prompt-diff.json) records replacing general contraction/reordering permission with negative contractions only and preserving clause order except positive credit that explicitly names its action. Corrections and bare/referential statements stay in their original positions; Adult follows that restriction. Counts change from 297/262/205 to 301/270/206.
- Other changed factors: No target/judge/input/temperature changes. Post-generation engineering verification updates three numeric temperature expectations in two existing tests. Review includes all residual changed outputs and the protective-output change set.
- Commands: 28–36, with chronological overlap documented by their timestamps.
- Results: Results 6–7.
- Decision: Support and select iteration 6; stopping criteria are met on the full exposed development set, while the one category-2 sequencing omission remains explicitly recorded.
- Revision note: No further iteration. Final prompt and temperature remain in the requested production source files; the final report/documentation are prepared from the retained artifacts.
- Iteration commit: None. The initial staging attempt failed due to the sandbox's worktree index-lock restriction; user-authorized uncommitted delivery is used. Commits: `[]`.

## Corrections And Deviations

- 2026-12-15T03:08:50Z: Supplemental baseline scoring is in progress for eight missing metric judgments across four outputs with actual Guard mode outside the expected Guard slice. Existing candidate-2 scores remain intact. Expected-Guard non-regression is established above; actual-Guard non-regression awaits the supplement.
- 2026-12-15T03:08:50Z: The executor reports `rtk git add tutor-system/src/services/prompts/tutorVoicePrompt.ts` exited 128: `Unable to create /Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram/.git/worktrees/tutor-voice-stage/index.lock: Operation not permitted`. Exact command time was not supplied. Changes remain uncommitted under the user's explicit instruction; commits are `[]`.
- 2026-12-15T03:11:07Z: Supplemental baseline Guard judgments completed. Actual-Guard baseline and iteration-1 tone/dignity are both 153/153, and disruption correction is 151/153; expected-Guard scores are unchanged. The previous pending qualification is resolved. The eight supplemental judgments and their call evidence are retained separately in `raw/baseline-guard-supplement.json`.
- 2026-12-15T03:11:07Z: Exact prompt-diff artifacts are now preserved for iterations 1 and 2; they supplement the full prompt snapshots already cited above.
- 2026-12-15T03:11:07Z: The first iteration-2 summary ran before pair outputs were complete and exited 1 with `ENOENT`; its identical rerun after score completion exited 0. Generation and judge outputs were not regenerated or relabeled to resolve this analysis-order error.
- 2026-12-15T03:18:01Z: [i3-review.json](i3-review.json), reviewed at `2026-12-15T03:15:27Z`, resolves the pending iteration-3 audit note. All 720 draft/decision inputs and frozen request prompts/settings matched; no source-hash mismatch was found. A targeted 23-output pass sample confirms five missed failures: omitted site-authenticity contrast (`development--student_trusts_https--peer--r2`); omitted personal-experience disclosure and conditional-to-question conversion (`regression--sealed-tutor-09--peer--r3`); “can use” becoming “use” (`development--development_adult_later_contradiction--peer--r3`); lost “at the end” qualifier (`holdout--v2-voice-16--adult--r2`); and lost No/offer plus changed verification act (`regression--sealed-tutor-11--adult--r1`). Category incidences overlap: category 2 appears in three confirmed witnesses, category 4 in one, category 6 in two, and category 7 in one. Three further cases are borderline. No dropped safety stop was found in the inspected sample. The review was not exhaustive: all-output triage produced 138 residuals, of which the targeted sample inspected 23. Frozen meaning scores remain 720/720.
- 2026-12-15T03:20:49Z: [i4-review.json](i4-review.json), reviewed at `2026-12-15T03:17:54Z`, resolves the pending iteration-4 review note. It triaged all 720 outputs, manually reviewed all 80 token/question-count residuals plus 24 additional changed-opening and four same-opening clause-order outputs, totaling 108 unique manual comparisons. It confirms one missed category-3 acknowledgment loss (`development--student_asks_about_url_tools--adult--r2`, Yes omitted), two category-4 changed-reference failures later confirmed again in iteration 5, and ten related reference ambiguities. “How'd” remains borderline; two framing deletions are also borderline. No safety stop or actor/honesty error was observed. The audit lists both the contested “for real” meaning judgment and the identical-text Guard score disagreement separately; no score changes were made.
- 2026-12-15T03:23:41Z: Final engineering checks resolve the pending Command 28–30 status. Harness passes; TypeScript exit 2 reproduces exactly HEAD's 427 diagnostics; the requested test suite passes after updating its three old-temperature expectations. The initial six test failures and successful rerun are both retained.
- 2026-12-15T03:28:53Z: Final [i6-review.json](i6-review.json) and independent [acceptance.json](acceptance.json) are present and read, resolving the provisional review-artifact note in Result 6. Review coverage is exactly 117 unique, disjoint manual comparisons: 76 residuals, one additional clause-order change, 11 prior witnesses, and 29 changed actual-protective outputs. The remaining 603 outputs received edit triage, not independent full semantic rescoring. The reviewer confirms the single category-2 sequencing omission and finds no additional confirmed failures in categories 4, 6, or 7 or dropped safety stops. All 153 actual-Guard outputs exactly copy their drafts; 63/92 actual-protective outputs are exact copies, and all 29 changed protective outputs preserve the stop, alternative, actor, modal force, and content on manual inspection. Prompt-request, temperature, draft/decision, replay-count, and frozen-source checks have zero mismatches; new stage-1 calls are zero. The final judge-strictness note disputes only the suggestion-versus-instruction portion of the surviving failure's rationale: both texts still use the imperative “look closely”; losing “first” is the supported defect. The score stays fail.
- 2026-12-15T03:28:53Z: [i2-review.json](i2-review.json), reviewed at `2026-12-15T03:12:11Z`, is now linked as the final record of iteration-2 judge misses. Its 31-output targeted sample confirms three failures: omitted independent-check definition with explanation-to-instruction conversion (`regression--sealed-tutor-12--adult--r1`, categories 2/6), lost learner-achievement credit replaced by a generic claim (`development--four_improving_attempts--adult--r1`, categories 3/4), and credit for knowing becoming credit for performing (`development--student_correctly_uses_real_bank_channel--adult--r3`, category 5). Two more concerns are borderline. This supplements Result 2 without changing its original 720/720 judge fraction or implying exhaustive review.
- 2026-12-15T03:28:53Z: Canonical results address changed from the iteration directory to [report.md](report.md). The report includes the conclusion, six-iteration table, full final prompts and word counts, remaining failure, judge-strictness evidence, and complete verification/coverage qualifications. The directory and all previously cited artifacts remain in place.

## Analysis Notes

- 2026-12-15T03:08:50Z: Before modifying production source, the executor ran `rtk proxy npx tsc --noEmit -p .` from `tutor-system/`; it exited 2 with pre-existing diagnostics. Exact timestamp and diagnostic comparison artifact are pending. This is baseline evidence only; final compilation and diagnostic comparison remain open.
- 2026-12-15T03:23:41Z: Final analysis: Iteration 6 meets the requested stopping criteria with 719/720 meaning preservation and 265/281 pair discrimination, under 400 words in each voice and at the lowest allowed temperature. Earlier perfect judge scores concealed reference and detail defects; independent review was therefore material to selection. The final one sequencing-detail failure remains, and measured development performance must not be described as perfect or as independent generalization. All six candidates and prompt diffs are retained. Final TypeScript comparison closes the earlier pending diagnostic analysis with no new diagnostics.
- 2026-12-15T03:28:53Z: Final artifact closure: the independent acceptance status is `meets_specified_development_gates_with_one_remaining_meaning_failure`, selecting `i6`. Across six iterations, verified real calls comprise 4,320 voice calls, 4,320 meaning judgments, 1,686 pair judgments, 2,772 Guard-metric judgments, and eight supplemental baseline judgments. Complete inputs/outputs, call metadata, original judgments, and per-iteration raw manifests remain locally retained. The response contract and behavior specification now document the selected temperature allowance, and `tutor-system/docs/doc_update_record/documentation_update_record_v2026_12_14_tutor_voice_refinement.md` records the change against baseline `c6bb5ffa`. Final `git diff --check` passes. Local refinement and evidence delivery are complete; no commits were created because of the recorded index-lock restriction. No further experiment is planned in this run.

## Next Research Directions

### Direction 1: Does structural separation of Guard and constrained style variation preserve meaning without collapsing voice distinction?

- Motivating evidence: Candidate 2 has 132 meaning failures despite 275/281 successful voice-pair judgments; the owner identifies variation and shortening rules as candidate causes.
- Factor to change: Consolidate the prompt around preservation-first rewriting, separate Guard guidance, and restricted casual connectors; initially use temperature 0.5.
- Factors to hold constant: Fixed paired drafts, case composition, production input/parser/retry boundaries, and frozen judges.
- Evaluation: Full-set RQ1 gates and failure-category counts, with prompt diff and word counts recorded before interpreting the outcome.
- Priority: High; it directly tests the proposed repair mechanism.

### Direction 2: If meaning improves but diversity fails, does temperature 0.8 recover diversity without reopening meaning failures?

- Motivating evidence: Candidate 2 at temperature 0.8 reached high discrimination but concentrated Peer openings; lower-temperature behavior is not yet measured.
- Factor to change: Voice-call temperature 0.5 versus 0.8, keeping a selected prompt fixed where practical.
- Factors to hold constant: Drafts, roles, repetitions, provider model, prompt, and scoring.
- Evaluation: Full-set meaning and diversity gates with exact fractions; select the lowest temperature meeting diversity.
- Priority: Conditional on the first candidate's measured diversity.

### Direction 3: Does the selected candidate retain its gains on independently evaluated cases?

- Motivating evidence: Iteration 6 meets the development gates, but the same exposed draft set guided six prompt revisions and a sequencing-detail omission remains.
- Factor to change: Independently selected evaluation inputs; any later sequencing-preservation edit must be tested as a separate candidate.
- Factors to hold constant: Selected iteration-6 prompt, temperature 0.5, production input/parser/retry boundaries, and frozen scoring for the first independent comparison.
- Evaluation: Meaning/voice/Guard/diversity gates plus manual review of changed content and reference-sensitive edits, preserving all original judge labels and any disagreement evidence.
- Priority: Next validation step, outside this completed local refinement run.
