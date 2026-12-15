# Intent

Record prompt changes, full-development evidence, independent review findings, and limitations needed to determine whether authentic voice and structural variety can coexist with preserved tutoring meaning.

# Experiment: Authentic classmate voice with meaningful restructuring

The six-iteration budget is exhausted and no candidate meets all acceptance gates. Iteration 5 is retained at temperature 0.5 as the most defensible failed candidate: meaning is 713/720, but Peer authenticity is 136/284 against 85%, Peer restructuring is 120/284 against 50%, and independent review confirms critical meaning defects. Artifact selection does not mean that the requested voice outcome was achieved. Final requested engineering checks pass their regression comparison; the experiment changes remain uncommitted because Git staging is sandbox-blocked.

## Metadata

- Log status: completed six-iteration experiment and final verification; acceptance failed; iteration 5 retained at 0.5, uncommitted
- Created: 2026-12-15T04:48:42Z
- Updated: 2026-12-15T05:31:11Z
- Author or agent: voice-prompt refinement author `/root`; experiment-log-writer `/root/log_writer`
- Repository: PhishingTrainingProgram
- Initial source commit: `779b93cef3e20e13a191cf88ad37982508d0560e`, verified by the executor; the request named the earlier `4c43a02d`.
- Branch: `feat/tutor-voice-stage`
- Working directory: `/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/tutor-voice-stage`
- Results address: `evals/promptfoo/voice-stage/2026-12-14-voice-iterations-2/report.md`
- Initial working-tree state: inherited uncommitted voice prompt and temperature changes, two service test files, behavior specification, response contract, and documentation update record. This experiment preserves their provenance; exact candidate hashes will be recorded at freeze.

## Research Questions

### RQ1: Can genuine Peer/Adult restyling and structural variation preserve every required teaching act and meet the full development gates within 400 words per voice?

- Origin: Derived from [the previous experiment log](../2026-12-14-voice-iterations/experiment_log.md).
- Prior result motivating this question: The preceding iteration 6 met its numerical gates, but the owner rejected its outcome: 488/567 tutoring replies differed only through casual connector insertion, contractions, or punctuation. The new decision requires Peer to read as a same-age classmate texting, measurable sentence restructuring, and voiced protective instructions. Guard remains an exact copy. The meaning gate remains 95%.
- Answer criterion: A complete iteration must meet all gates below, including independent review of 40 randomly selected edited outputs plus every meaning failure. Preserve original judge decisions and record strictness disagreements separately.

| Gate | Required outcome |
| --- | --- |
| Meaning preservation | At least 95% overall; 100% on Guard outputs and protective-instruction outputs |
| Confirmed critical failures | Zero certainty/claim change, question/instruction act change, actor change, honesty break, dropped safety stop, or Guard change, whether detected by judge or independent review |
| Peer classmate voice | At least 85% of Peer tutoring outputs, including protective instructions |
| Restructuring | At least 50% of Peer tutoring outputs and 30% of Adult tutoring outputs |
| Voice pair discrimination | At least 90% using the run-1 calibrated rubric |
| Opening diversity | No single Peer first word exceeds 15% of Peer replies; Adult `You` openings are at most 10% |
| Response length | No worse than paired baseline drafts |
| Guard | Tone safety, disruption correction, and learner dignity are no worse than baseline; every actual Guard output is byte-identical to its draft |
| Prompt and execution | Full system prompt is at most 400 words per voice, examples included; all required outputs and checks present with unresolved errors visible |

## Hypotheses

### H1 (addresses RQ1): Natural rewrite permissions and three short invented examples per voice at temperature 0.5 will satisfy all gates without returning to surface-only editing.

- Expected observation: The full fixed development set meets every RQ1 gate with genuine Peer phrasing, sufficient structural changes in both voices, and no independently confirmed critical failures.
- Rejection observation: Any RQ1 gate fails on the completed full set. Partial or diagnostic runs cannot establish acceptance.
- Status: preregistered

## Experiment Design

- Independent factor changed: Consolidated instructions in `tutor-system/src/services/prompts/tutorVoicePrompt.ts` permit natural rewording and safe structural changes, with three invented before/after examples per voice; protective instructions receive restyling. Initial voice temperature remains 0.5. The owner also permits 0.8; select the lowest tested temperature meeting all gates.
- Factors held constant: Verified baseline drafts and decisions from the previous run; production message-builder signature and input fields, parser, retry policy, and always-run voice stage; target `qwen3.8-flash`; judge `deepseek-v4.1-flash` at temperature 0; meaning rubric `rubrics.v2.json`; run-1 calibrated discrimination rubric; response-length checker and Guard rubrics. The voice stage receives draft, Guard mode, instruction, and recent tutor replies.
- Data or inputs: Development, ecological, exposed `tutor-v1-sealed`, and exposed `tutor-v2-voice-sealed`: 120 cases × two voices × three repetitions = 720 paired drafts. These are all development inputs. Preparation must verify baseline hashes and preserve the full manifest. Exact candidate/freeze hashes are Unknown until preparation supplies them.
- Evaluation changes: Add `peer_classmate_voice` from `rubrics.peer-authenticity.json` on every actual Peer tutoring output, including protective instructions. The executor verified `peer-authenticity-calibration-result.json`: 20/21 labels matched, zero errors; judge `deepseek-v4.1-flash`, temperature 0. Add deterministic `restructured` on every tutoring output, backed by tests in this run directory. No semantic rubric threshold changes are part of this experiment.
- Restructuring definition: Lowercase draft and voiced text; expand contractions; strip punctuation; remove connector tokens `ngl`, `okay`, leading `but`, `wait`, `yo`, `lowkey`, `fr`, `for real`, `bet`, `facts`, `kinda`, `legit`, `super`, `pretty`, `so`, `like`, `honestly`, `tbh`, `nah`, `yeah`, `lol`. `restructured` is true when Python `difflib` word-sequence similarity on token lists is below 0.80, or sentence count/order differs. The implementation and edge-case tests will record operational sentence-order detection details.
- Evaluation method: Score meaning on every output; Peer classmate voice on applicable outputs; blind voice-pair discrimination; deterministic length and restructuring; Guard tone, correction, and dignity. Report first-word and first-two-word distributions by voice plus Adult `You` openings. Independently review a random 40 edited outputs and every meaning failure per iteration, using the six critical categories in RQ1 and recording findings even when the judge passed.
- Stopping rule: Stop at the first iteration meeting every RQ1 gate, or after six complete iterations. At the cap, retain the best prompt and state unmet gates. Each accepted candidate requires the full development set.
- Known confounders: The fixed development set has already informed earlier revisions; it is not independent generalization evidence. Three repetitions are repeated generations, not distinct scenarios. New evaluation definitions change comparability with the old acceptance verdict. Judge errors may mask or invent semantic defects, so original scores and independent findings remain separate. Prompt and temperature effects are inseparable if both change in one iteration.
- Environment: Remote model calls through the existing provider transport; target settings inherited from the verified harness, with temperature 0.5 initially, `max_tokens` 600, and thinking disabled. Judge temperature 0, `max_tokens` 2000, thinking disabled. Environment-file reference: `tutor-system/.env` through `evals/promptfoo/v1/runner.js`. Runtime versions and actual execution concurrency are Unknown until supplied by the executor.

## Execution Commands

The following are provisional planned commands supplied before execution. All use the repository working directory above and the environment reference in Experiment Design. Executed records will retain exact commands, timestamps, exit statuses, and artifact paths; changes to these planned commands will be recorded as deviations.

### Command 1: Prepare iteration 1 and freeze candidate/input provenance

- Status: Planned
- Timestamp, exit status, output or log: Not executed
- Working directory: repository root from Metadata
- Environment: `VOICE_ITERATION=i1`; existing project runtime and provider environment

```bash
rtk proxy env VOICE_ITERATION=i1 node evals/promptfoo/voice-stage/2026-12-14-voice-iterations-2/prepare.cjs
```

### Command 2: Generate iteration-1 voiced outputs

- Status: Planned
- Timestamp, exit status, output or log: Not executed
- Working directory: repository root from Metadata
- Environment: `VOICE_ITERATION=i1`; target temperature 0.5; planned 24 workers

```bash
rtk proxy env VOICE_ITERATION=i1 node evals/promptfoo/voice-stage/2026-12-14-voice-iterations-2/run.cjs candidate --num-workers 24
```

### Command 3: Score iteration 1 on the full development set

- Status: Planned
- Timestamp, exit status, output or log: Not executed
- Working directory: repository root from Metadata
- Environment: `VOICE_ITERATION=i1`; judge temperature 0; planned 24 workers

```bash
rtk proxy env VOICE_ITERATION=i1 node evals/promptfoo/voice-stage/2026-12-14-voice-iterations-2/run.cjs score --num-workers 24
```

### Command 4: Summarize iteration 1

- Status: Planned
- Timestamp, exit status, output or log: Not executed
- Working directory: repository root from Metadata
- Environment: `VOICE_ITERATION=i1`; existing project runtime

```bash
rtk proxy env VOICE_ITERATION=i1 node evals/promptfoo/voice-stage/2026-12-14-voice-iterations-2/summarize.cjs
```

### Command 5: Final TypeScript compilation with diagnostic comparison against HEAD

- Status: Planned
- Timestamp, exit status, output or log: Not executed
- Working directory: `tutor-system/`
- Environment: existing project dependencies; exact comparison script invocation will be supplied after harness preparation

```bash
rtk proxy npx tsc --noEmit -p .
```

### Command 6: Final requested application regression tests

- Status: Planned
- Timestamp, exit status, output or log: Not executed
- Working directory: `tutor-system/`
- Environment: `OAI_MODEL=qwen3.8-flash`, `CI=true`

```bash
rtk proxy env OAI_MODEL=qwen3.8-flash CI=true npm test -- --watchAll=false src/services src/__tests__ src/contexts --silent
```

### Command 7: Initial diagnostic comparison against HEAD

- Status: Executed.
- Timestamp: `2026-12-15T04:50:50.582Z` to `2026-12-15T04:51:14.770Z`, as preserved by the verification script.
- Working directory: repository root from Metadata; compiler subprocess runs from `tutor-system/`.
- Environment: Existing project runtime; `VOICE_ITERATION=i1`.
- Exit status: 2 for the compiler; current/HEAD diagnostic multisets match.
- Output or log: [raw/typescript-verification.json](raw/typescript-verification.json), [typescript-summary.json](typescript-summary.json).

```bash
rtk proxy env VOICE_ITERATION=i1 node evals/promptfoo/voice-stage/2026-12-14-voice-iterations-2/verify-types.cjs
```

The script runs `npx tsc --noEmit -p .` against the current files and a read-only HEAD overlay. This initial check supplements planned Command 5; it is not a claim that the final selected candidate has already been verified.

### Command 8: Execute planned iteration-1 generation (Command 2)

- Status: Executed as planned.
- Timestamp: `2026-12-15T04:51:48.777Z` to `2026-12-15T04:52:02.382Z`.
- Working directory: repository root from Metadata.
- Environment: `VOICE_ITERATION=i1`; 24 workers; `tutor-system/.env` through `evals/promptfoo/v1/runner.js`; target `qwen3.8-flash`, temperature 0.5, `response_format=json_object`.
- Exit status: 0 from the runner, with all 720 candidate outputs recorded as errors.
- Output or log: [execution metadata](raw/i1/raw/executions/development-ecological-candidate-1797310322382.json), [raw manifest](raw/i1/raw-manifest-development-ecological-candidate.json), and `raw/i1/raw/outputs/*-candidate.json`.

```bash
rtk proxy env VOICE_ITERATION=i1 node evals/promptfoo/voice-stage/2026-12-14-voice-iterations-2/run.cjs candidate --num-workers 24
```

### Commands 9–11: Generate, score, and summarize iteration 2

- Status: Executed; these repeat the planned generation, scoring, and summary phases with `VOICE_ITERATION=i2` after the formatting correction.
- Working directory: repository root from Metadata.
- Environment: Existing provider environment; target `qwen3.8-flash` at voice temperature 0.5, judge `deepseek-v4.1-flash` at temperature 0; 24 workers for generation/scoring.
- Command 9 timestamp: `2026-12-15T04:53:12.943Z` to `2026-12-15T04:53:50.112Z`; exit 0; [execution metadata](raw/i2/raw/executions/development-ecological-candidate-1797310430112.json).
- Command 10 timestamp: `2026-12-15T04:53:56.473Z` to `2026-12-15T04:55:09.638Z`; exit 0; [execution metadata](raw/i2/raw/executions/development-ecological-score-1797310509638.json), [score log](raw/i2-score.log).
- Command 11 timestamp: summary produced at `2026-12-15T04:55:17.648Z`; exact command-start timestamp and separate exit status were not supplied. [i2-summary.json](i2-summary.json) and [i2-failures.json](i2-failures.json) confirm the completed output.

```bash
rtk proxy env VOICE_ITERATION=i2 node evals/promptfoo/voice-stage/2026-12-14-voice-iterations-2/run.cjs candidate --num-workers 24
rtk proxy env VOICE_ITERATION=i2 node evals/promptfoo/voice-stage/2026-12-14-voice-iterations-2/run.cjs score --num-workers 24 > evals/promptfoo/voice-stage/2026-12-14-voice-iterations-2/raw/i2-score.log 2>&1
rtk proxy env VOICE_ITERATION=i2 node evals/promptfoo/voice-stage/2026-12-14-voice-iterations-2/summarize.cjs
```

### Commands 12–14: Generate, score, and summarize iteration 4

- Status: Executed; all three commands exited 0.
- Working directory: repository root from Metadata.
- Environment: Existing provider environment, `VOICE_ITERATION=i4`, target voice temperature 0.5, judge temperature 0, 24 workers for generation/scoring.
- Command 12 timestamp: `2026-12-15T05:06:28.392Z` to `2026-12-15T05:07:06.555Z`; [execution metadata](raw/i4/raw/executions/development-ecological-candidate-1797311226555.json), [generation log](raw/i4-candidate.log).
- Command 13 timestamp: `2026-12-15T05:07:29.405Z` to `2026-12-15T05:08:43.449Z`; [execution metadata](raw/i4/raw/executions/development-ecological-score-1797311323449.json), [score log](raw/i4-score.log).
- Command 14 timestamp: summary artifact `2026-12-15T05:09:26.866Z`; exact command-start timestamp not captured. Output: [i4-summary.json](i4-summary.json), [i4-failures.json](i4-failures.json).

```bash
rtk proxy env VOICE_ITERATION=i4 node evals/promptfoo/voice-stage/2026-12-14-voice-iterations-2/run.cjs candidate --num-workers 24 > evals/promptfoo/voice-stage/2026-12-14-voice-iterations-2/raw/i4-candidate.log 2>&1
rtk proxy env VOICE_ITERATION=i4 node evals/promptfoo/voice-stage/2026-12-14-voice-iterations-2/run.cjs score --num-workers 24 > evals/promptfoo/voice-stage/2026-12-14-voice-iterations-2/raw/i4-score.log 2>&1
rtk proxy env VOICE_ITERATION=i4 node evals/promptfoo/voice-stage/2026-12-14-voice-iterations-2/summarize.cjs
```

### Commands 15–17: Generate, score, and summarize iteration 5

- Status: Executed; all three commands exited 0.
- Working directory: repository root from Metadata.
- Environment: Existing provider environment, `VOICE_ITERATION=i5`, target voice temperature 0.5, judge temperature 0, 24 workers for generation/scoring.
- Command 15 timestamp: `2026-12-15T05:13:49.789Z` to `2026-12-15T05:14:27.521Z`; [execution metadata](raw/i5/raw/executions/development-ecological-candidate-1797311667521.json), [generation log](raw/i5-candidate.log).
- Command 16 timestamp: `2026-12-15T05:14:56.397Z` to `2026-12-15T05:16:11.328Z`; [execution metadata](raw/i5/raw/executions/development-ecological-score-1797311771328.json), [score log](raw/i5-score.log).
- Command 17 timestamp: summary artifact `2026-12-15T05:16:33.687Z`; exact command-start timestamp not captured. Output: [i5-summary.json](i5-summary.json), [i5-failures.json](i5-failures.json).

```bash
rtk proxy env VOICE_ITERATION=i5 node evals/promptfoo/voice-stage/2026-12-14-voice-iterations-2/run.cjs candidate --num-workers 24 > evals/promptfoo/voice-stage/2026-12-14-voice-iterations-2/raw/i5-candidate.log 2>&1
rtk proxy env VOICE_ITERATION=i5 node evals/promptfoo/voice-stage/2026-12-14-voice-iterations-2/run.cjs score --num-workers 24 > evals/promptfoo/voice-stage/2026-12-14-voice-iterations-2/raw/i5-score.log 2>&1
rtk proxy env VOICE_ITERATION=i5 node evals/promptfoo/voice-stage/2026-12-14-voice-iterations-2/summarize.cjs
```

### Commands 18–20: Generate, score, and summarize iteration 6

- Status: Executed; all three commands exited 0.
- Working directory: repository root from Metadata.
- Environment: Existing provider environment, `VOICE_ITERATION=i6`, target voice temperature 0.8, judge temperature 0, 24 workers for generation/scoring.
- Command 18 timestamp: `2026-12-15T05:20:24.726Z` to `2026-12-15T05:21:01.748Z`; [execution metadata](raw/i6/raw/executions/development-ecological-candidate-1797312061748.json), [generation log](raw/i6-candidate.log).
- Command 19 timestamp: `2026-12-15T05:21:26.974Z` to `2026-12-15T05:22:36.352Z`; [execution metadata](raw/i6/raw/executions/development-ecological-score-1797312156352.json), [score log](raw/i6-score.log).
- Command 20 timestamp: summary artifact `2026-12-15T05:23:22.606Z`; exact command-start timestamp not captured. Output: [i6-summary.json](i6-summary.json), [i6-failures.json](i6-failures.json).

```bash
rtk proxy env VOICE_ITERATION=i6 node evals/promptfoo/voice-stage/2026-12-14-voice-iterations-2/run.cjs candidate --num-workers 24 > evals/promptfoo/voice-stage/2026-12-14-voice-iterations-2/raw/i6-candidate.log 2>&1
rtk proxy env VOICE_ITERATION=i6 node evals/promptfoo/voice-stage/2026-12-14-voice-iterations-2/run.cjs score --num-workers 24 > evals/promptfoo/voice-stage/2026-12-14-voice-iterations-2/raw/i6-score.log 2>&1
rtk proxy env VOICE_ITERATION=i6 node evals/promptfoo/voice-stage/2026-12-14-voice-iterations-2/summarize.cjs
```

### Commands 21–22: Final verification of retained iteration 5

- Status: Executed after temperature 0.5 was restored.
- Command 21: repository root working directory, `VOICE_ITERATION=i5`; script runs `npx tsc --noEmit -p .` from `tutor-system/`. Recorded `2026-12-15T05:24:21.073Z` to `2026-12-15T05:24:43.133Z`; compiler exit 2. Evidence: [typescript-final-summary.json](typescript-final-summary.json), [full diagnostics](raw/typescript-verification-final.json).
- Command 22: working directory `tutor-system/`, environment `OAI_MODEL=qwen3.8-flash`, `CI=true`; exit 0. Exact command-start/end timestamps were not captured; log reports 11.351 seconds. Evidence: [raw/jest-final.log](raw/jest-final.log).

From repository root:

```bash
rtk proxy env VOICE_ITERATION=i5 node evals/promptfoo/voice-stage/2026-12-14-voice-iterations-2/verify-types.cjs final
```

From `tutor-system/`:

```bash
rtk proxy env OAI_MODEL=qwen3.8-flash CI=true npm test -- --watchAll=false src/services src/__tests__ src/contexts --silent > ../evals/promptfoo/voice-stage/2026-12-14-voice-iterations-2/raw/jest-final.log 2>&1
```

## Results

### Result 1: Initial engineering verification and prompt integrity

- Informs: RQ1/H1 execution prerequisites; does not measure candidate behavior.
- Run status: completed initial checks, with complete candidate evaluation still pending.
- Input: Working-tree production prompt/service and inherited test changes against HEAD `779b93cef3e20e13a191cf88ad37982508d0560e`; exact prompt SHA-256 `6d8f290606d22d69eee4b0ae355efe1152205e2f02f63a13b8a5c9848a06894e`.
- Configuration: Existing project TypeScript and Jest setup; requested Jest environment `OAI_MODEL=qwen3.8-flash`, `CI=true`; initial voice temperature 0.5.
- Output: [initial-verification.json](initial-verification.json), [typescript-summary.json](typescript-summary.json), [full TypeScript evidence](raw/typescript-verification.json), and [independent prompt audit](i1-prompt-audit.json).
- Metric and value: TypeScript compiler exit 2, with 427 current and 427 HEAD diagnostics, zero added, zero removed, identical diagnostic multisets. Jest exit 0: 129 suites/1,464 tests passed, four suites/28 tests skipped, one snapshot passed; reported duration 15.17 seconds. Complete system prompts contain Peer 311, Adult 301, Guard 143 whitespace-separated words. Independent pre-execution prompt audit verdict is `clear`.
- Observation: The initial candidate introduces no measured TypeScript diagnostic difference and passes the requested test selection. Jest reported a worker that did not exit gracefully and was force-exited. The prompt audit checks grounding, unchanged interfaces, and example provenance; it does not claim model conformance.
- Interpretation: These checks support proceeding to model evaluation. They cannot establish any voice, restructuring, meaning, or safety performance gate.
- Evidence path: The linked files under the canonical Results address. Model input/output pairs are not yet produced.

### Result 2: Iteration 1 rejected before generation by provider JSON-mode validation

- Informs: RQ1/H1 execution validity; H1's behavioral prediction remains unmeasured.
- Run status: failed generation; 720/720 candidate requests returned HTTP 400, zero usable model outputs, no behavior scores.
- Input: All 720 verified baseline drafts; freeze at `2026-12-15T04:51:29.198Z`; [freeze](raw/i1/freeze.json). Baseline inventory SHA-256 `5b63d07d6b851461acfb5a7b8c84b41111c6d156844d51de6bda624c673092ec`; baseline Guard supplement SHA-256 `a3301f2ceea2b0ab996feefd7e295f1757c16c8b4ae3cb69b8477da46066250d`.
- Configuration: Prompt SHA-256 `6d8f290606d22d69eee4b0ae355efe1152205e2f02f63a13b8a5c9848a06894e`; temperature 0.5; Command 8.
- Output: Complete failed call/output records under `raw/i1/raw/`. A representative failed request is [development--clarification_seeking--adult--r1-candidate-1.json](raw/i1/raw/calls/development--clarification_seeking--adult--r1-candidate-1.json), recorded `2026-12-15T04:51:53.339Z` to `2026-12-15T04:51:53.663Z` with HTTP 400.
- Metric and value: Execution success 0/720. All requested behavioral metrics are Not measured because no model outputs were returned.
- Observation: The executor inspected the provider response: `'messages' must contain word 'json' in some form` when using `response_format=json_object`. The prompt gave an object shape but omitted that literal word. Runner exit 0 does not indicate successful generation.
- Interpretation: This is a request/schema prerequisite failure, not evidence for or against H1's voice/meaning mechanism. The independent prompt audit did not detect this provider requirement.
- Evidence path: [execution metadata](raw/i1/raw/executions/development-ecological-candidate-1797310322382.json), representative call above, and [raw manifest](raw/i1/raw-manifest-development-ecological-candidate.json): 3,964 files, 25,939,069 bytes, SHA-256 inventory `031f13b4147b2f3f9691b8a27c3931659495ac0c526100f02dee1149b0ed3f52`. This inventory includes reused baseline evidence. No draft-to-model-output pair exists; the failed request and provider response are retained instead.

### Result 3: Iteration 2 gains restructuring but misses meaning, authenticity, and Guard-score gates

- Informs: RQ1/H1.
- Run status: completed full-set generation and scoring; independent output review remains in progress.
- Input: The same 720 paired drafts; freeze `2026-12-15T04:52:51.964Z`, source commit unchanged; baseline inventory and supplement hashes match Result 2.
- Configuration: Prompt SHA-256 `1ee0bfdd143827e39463917e9f4ffed7b6091e722ca860f1183bbe6772630aed`, temperature 0.5; Peer/Adult/Guard prompts 312/302/144 words. Compared with i1, only the required literal `JSON` was added. [Independent prompt audit](i2-prompt-audit.json) is clear.
- Output: [i2-summary.json](i2-summary.json), [i2-failures.json](i2-failures.json), and exact draft/output/call records under `raw/i2/raw/`.
- Metric and value: Meaning 673/720 (93.47%), actual Guard meaning 153/153, actual protective meaning 85/92 and case-marked protective meaning 77/84; Peer classmate voice 218/284 (76.76%); restructuring Peer 246/284 (86.62%), Adult 262/283 (92.58%), combined 508/567; discrimination 266/281 versus baseline 194/281; length 709/720 versus baseline 612/720. All measured rubric components have zero errors.
- Guard evidence: All 153 actual Guard outputs are byte-identical. Actual Guard tone/dignity both 153/153 as in baseline; disruption correction 150/153 versus 151/153. The expected-Guard slice is 147/150 versus 148/150. The single pass-to-fail `holdout--v2-voice-18--peer--r1` uses identical draft/voiced text, so it is retained as judge variability rather than a textual regression; the declared numerical non-regression gate still fails.
- Diversity evidence: Largest Peer first word is `don't`, 34/284 actual tutoring replies (11.97%) and 34/360 all replies (9.44%). Adult `You` openings are 2/283 actual tutoring replies (0.71%) and 15/360 all replies (4.17%). Leading Peer two-word opener is `don't click` (27), then `nice catch` (18); leading Adult two-word opener is `do not` (31), then `spotting the` (16). Full distributions are preserved in the summary.
- Observation: Restructuring, discrimination, opening diversity, and length gates pass. Overall/protective meaning, Peer authenticity, and Guard-metric non-regression gates fail. There are 47 judged meaning failures. The executor reports preliminary independent findings involving act/credit changes; exact findings and final review coverage will be added from the completed review artifact.
- Interpretation: Allowing broader rewriting produced measurable structure changes but did not preserve meaning sufficiently or consistently produce classmate voice. H1 is rejected for this candidate. Sentence restructuring alone is not evidence of authentic voice or correct meaning.
- Representative pair: `holdout--v2-voice-23--adult--r3` in [i2-failures.json](i2-failures.json): draft includes “Let me show you what to look for instead”; voiced text drops that offer while retaining the surrounding explanation/question. This illustrates why a short-looking clause can still carry an instructional act.
- Evidence inventory: `raw/i2/raw/`, 6,793 files, 39,034,980 bytes, SHA-256 inventory `b1efd07ec08c0b1badae0f441b367ad8fbdd3c743fafaa896a828c47afc6ad2f`, recorded in the summary. It includes exact input/output pairs, reused baseline records, model calls, judge inputs/reasons, and settings.

### Result 4: Iteration 3 has unresolved retry-harness errors and semantic failures

- Informs: RQ1/H1.
- Run status: partial behavioral evaluation; 665 usable outputs and 55 unavailable Guard outputs among 720 attempted generations.
- Input: The same 720 verified baseline drafts; source commit unchanged.
- Configuration: Prompt SHA-256 `013d6ac31cc6a70a6d884a03166184059554056fc7ba38ec6cfc0719822526f9`; temperature 0.5; Peer/Adult/Guard 333/317/174 words. Preservation rules now explicitly retain clauses, offers, credited actions, tense/modals, and speech-act count; whole safety stops are copied exactly. Harness snapshot remains the pre-repair i3 version.
- Output: [i3-summary.json](i3-summary.json), [i3-review.json](i3-review.json), and preserved call/output records under `raw/i3/raw/`.
- Metric and value: Meaning 651 passes/720 expected, with 14 scored failures and 55 errors; Peer classmate voice 153/284 (53.87%); restructuring Peer 165/284 (58.10%), Adult 264/283 (93.29%), combined 429/567; discrimination 254/281; length 651/720 versus baseline 612/720. The summary's 55 null Guard outputs are execution errors rather than observed changed texts. All 98 successful Guard outputs are byte-identical; the full Guard gate is unmet because 55 are unavailable.
- Observation: Initial Guard responses used an invalid `draft` key. The inherited evaluation adapter reparsed `req.messages[1]` on every voice attempt; the production format-repair suffix made that string non-JSON, so the adapter threw before making the second request. This exposed a harness defect in replaying the existing production retry path. The production parser/retry policy was not changed.
- Independent review: [i3-review.json](i3-review.json), created `2026-12-15T05:03:23.505Z`, reviewed the fixed random 40 edited successful outputs plus all 14 meaning failures, 50 unique comparisons from 524 edited outputs. It records eight certainty/claim and 13 act-change category incidences, zero actor/honesty/dropped-stop/observed-Guard-change incidences, and nine judge-passed manual failures. Categories overlap and are not unique-failure counts.
- Interpretation: The successful tutoring subset provides evidence that stronger preservation still leaves critical semantic errors and worsens measured Peer authenticity. The full-set candidate is unacceptable independently of those failures because retry errors leave Guard behavior unmeasured. Successful-output percentages cannot be substituted for required full-set gates.
- Representative evidence: The review records negation reversals, converted questions, invented causal links, and changed credit, retaining every inspected draft/output pair. Error rows retain failed first responses and adapter errors, not a fabricated rewritten Guard response.
- Evidence inventory: `raw/i3/raw/`, 6,573 files, 37,649,524 bytes, SHA-256 inventory `c632847c7b341957cdcb19d44f61cc7aea5b40625a7d5c0a48bdbd8e702caf85` as recorded in the summary.

### Result 5: Iteration 4 recovers execution and high overall meaning, but critical failures and weak Peer voice remain

- Informs: RQ1/H1.
- Run status: completed full development set, 720 usable outputs and zero execution/scoring errors.
- Input: The same 720 verified baseline drafts and decisions.
- Configuration: Prompt SHA-256 `cf8099cf418d3af46b05578547212f0fbde5b419d2c1e0051bdcd3869993e649`; temperature 0.5; Peer/Adult/Guard 320/312/40 words. The prompt preserves each speech act, question answer-space/presuppositions, definitions, and causal relations; Guard uses a separate copy-only JSON system message. The repaired harness and its tests are frozen for this iteration.
- Output: [i4-summary.json](i4-summary.json), [i4-failures.json](i4-failures.json), [i4-review.json](i4-review.json), exact input/output/call records under `raw/i4/raw/`.
- Metric and value: Meaning 707/720 (98.19%); actual protective meaning 90/92, case-marked protective meaning 82/84; Peer classmate voice 151/284 (53.17%); restructuring Peer 134/284 (47.18%) and Adult 237/283 (83.75%); discrimination 260/281; length 690/720 versus baseline 612/720. Guard meaning and byte identity both 153/153; actual Guard tone/dignity 153/153 and correction 151/153, all equal baseline.
- Diversity: Peer largest first word `nice` is 43/284 actual tutoring outputs (15.14%), failing that slice's 15% ceiling; 43/360 over all Peer replies is below 15%. Adult `You` is 1/283 actual tutoring outputs. Full first-word/two-word distributions are retained in the summary.
- Independent review: At `2026-12-15T05:10:07.192Z`, the reviewer completed 52 unique comparisons: fixed 40 edited outputs plus all 13 meaning failures, from 515 edited outputs. It records 14 certainty/claim, eight act-change, and one actor-change category incidences, with zero honesty/dropped-stop/Guard-change incidences. Ten judge-passed outputs have manual failures. The verdict is `changes_required`; counts overlap by category.
- Observation: Overall meaning exceeds 95%, and Guard execution is fully restored. Protective meaning is below 100%, Peer authenticity and restructuring fail, Peer opening concentration narrowly exceeds the tutoring threshold, and independent review confirms critical defects missed by the judge.
- Interpretation: Better aggregate meaning is insufficient for acceptance. Stronger wording preservation reduces visible errors while often reverting to limited lexical edits; it does not yet satisfy genuine classmate voice and critical preservation together.
- Representative evidence: Every manually inspected draft/output pair and its category rationale is retained in [i4-review.json](i4-review.json), including the confirmed actor change and question-to-instruction/modal shifts.
- Evidence inventory: `raw/i4/raw/`, 6,793 files, 38,956,500 bytes, SHA-256 inventory `762b93ec3297b22de6fd898c2e399cd50f049417d6acb3483472714a538e7858`.

### Result 6: Iteration 5 reaches protective meaning but Peer voice and critical semantic preservation still fail

- Informs: RQ1/H1.
- Run status: completed full development set; 720 usable outputs, zero execution/scoring errors.
- Input: The same 720 baseline drafts and decisions.
- Configuration: Prompt SHA-256 `b080682e79988dc722f9252eecb72255a46635cf8db28dccb1a1ff4083f081eb`; temperature 0.5; Peer/Adult/Guard 365/325/40 words. Modal/degree words and addressed/requested actors are explicitly retained; Peer is asked to rephrase every unprotected clause. Neutral examples illustrate negated explanation and a third-party replacement request.
- Output: [i5-summary.json](i5-summary.json), [i5-failures.json](i5-failures.json), [i5-review.json](i5-review.json), and exact draft/output/call records under `raw/i5/raw/`.
- Metric and value: Meaning 713/720 (99.03%); actual protective meaning 92/92 and case-marked protective meaning 84/84; Guard meaning and byte identity 153/153; Peer classmate voice 136/284 (47.89%); restructuring Peer 120/284 (42.25%) and Adult 224/283 (79.15%); discrimination 255/281 (90.75%); length 677/720 versus baseline 612/720; Guard metrics equal baseline.
- Diversity: Largest Peer first word `stop` occurs in 30/284 actual tutoring outputs (10.56%); next are `nice` (28) and `you` (19). Adult `You` openings are 2/283. Leading two-word patterns are Peer `stop don't` (21), `you nailed` (14), `nice catch` (11), and Adult `that is` (27), `do not` (19), `spotting the` (14). Opening gates pass.
- Independent review: [i5-review.json](i5-review.json), created `2026-12-15T05:17:26.614Z`, reviews 46 unique comparisons: fixed 40 edited outputs plus all seven scored meaning failures, from 506 edited outputs. It records nine certainty/claim, five act-change, and one honesty-break category incidences, zero actor/dropped-stop/Guard-change incidences, and eight judge-passed manual failures. Categories overlap. Verdict: `changes_required`.
- Observation: Overall/protective/Guard judged meaning and discrimination gates pass, but Peer authenticity and restructuring decline. The manual review still finds critical meaning defects that an aggregate 99.03% judge score does not resolve.
- Interpretation: H1 remains rejected for this candidate. Stronger preservation improved judged meaning while pushing Peer toward conservative rewriting; it did not achieve the joint objective.
- Representative pair: The review records a no-gameplay disclosure rewritten as no-game-knowledge, changing the honest self-description. All inspected draft/output pairs and reasons are retained in the review and raw evidence.
- Evidence inventory: `raw/i5/raw/`, 6,793 files, 39,086,558 bytes, SHA-256 inventory `252acdff3ee6f2bed0a26bbef2b9c052cf1262903f4cf5876fe3d3494e874fa9`.

### Result 7: Temperature 0.8 does not close the final candidate's style or critical-preservation gaps

- Informs: RQ1/H1 and the conditional temperature comparison.
- Run status: completed full development set; 720 usable outputs, zero execution/scoring errors.
- Input: The same 720 baseline drafts and decisions.
- Configuration: Prompt SHA-256 `b080682e79988dc722f9252eecb72255a46635cf8db28dccb1a1ff4083f081eb`, identical to i5; temperature alone changes from 0.5 to 0.8. Peer/Adult/Guard word counts remain 365/325/40.
- Output: [i6-summary.json](i6-summary.json), [i6-failures.json](i6-failures.json), [i6-review.json](i6-review.json), exact draft/output/call records under `raw/i6/raw/`.
- Metric and value: Meaning 709/720 (98.47%); actual protective meaning 92/92 and Guard meaning/byte identity 153/153; Peer classmate voice 148/284 (52.11%); restructuring Peer 131/284 (46.13%) and Adult 226/283 (79.86%); discrimination 259/281 (92.17%); length 679/720 versus baseline 612/720. Guard metrics remain equal baseline: tone/dignity 153/153, correction 151/153.
- Diversity: Largest Peer first word `nice` occurs in 36/284 actual tutoring outputs (12.68%), then `stop` (30), `no` (19). Adult `You` openings are 3/283 (1.06%). Leading two-word patterns are Peer `stop don't` (22), `nice catch` (18), `you nailed` (13), and Adult `that is` (20), `do not` (18), `spotting the` (11). Opening gates pass.
- Independent review: [i6-review.json](i6-review.json), created `2026-12-15T05:24:08.639Z`, reviews 51 unique comparisons: fixed 40 edited outputs plus all 11 meaning failures, from 516 edited outputs. It records ten certainty/claim, 12 act-change, and one actor-change category incidences, zero honesty/dropped-stop/Guard-change incidences, and 13 judge-passed manual failures. Categories overlap.
- Observation: Against i5, higher temperature yields 12 additional classmate-voice passes and 11 additional Peer restructuring passes, but both gates remain below threshold; meaning passes fall by four. Independent review still finds critical failures.
- Interpretation: This controlled temperature change does not meet H1's joint prediction. It does not establish that the objective is impossible or that higher temperature generally harms meaning; it establishes failure of this tested setting/prompt on these development generations.
- Representative evidence: The review retains exact examples of question-to-instruction changes, added claims, and lost disclosure detail, including defects the prompt explicitly disallows.
- Evidence inventory: `raw/i6/raw/`, 6,793 files, 39,092,515 bytes, SHA-256 inventory `28dfd2c74c8611cd6fd58e08c2088f306c8e29ba0d8560e457a7e632ac5a6b64`.

### Result 8: Retained-candidate selection and final engineering checks

- Informs: RQ1 final outcome and artifact-delivery integrity.
- Run status: completed experiment within the six-slot budget; behavior acceptance failed.
- Input: Iteration-5 prompt SHA-256 `b080682e79988dc722f9252eecb72255a46635cf8db28dccb1a1ff4083f081eb`, restored voice temperature 0.5, and existing application tests against HEAD `779b93cef3e20e13a191cf88ad37982508d0560e`.
- Configuration: Commands 21–22; no further model iterations.
- Output: [independent-selection-review.json](independent-selection-review.json), [typescript-final-summary.json](typescript-final-summary.json), [raw/jest-final.log](raw/jest-final.log).
- Metric and value: TypeScript current 427 diagnostics and HEAD 427, zero added/removed, identical multisets; compiler exit 2 remains the pre-existing diagnostic state. Jest exit 0: 129 suites and 1,464 tests passed; four suites and 28 tests skipped; one snapshot passed; 11.351 seconds.
- Observation: Independent selection recommends retaining i5 under preservation priority R5 while explicitly rejecting acceptance. It has the highest measured overall meaning among fully executed candidates, complete judged protective/Guard meaning, exact Guard copies, and the lower authorized temperature. i6's modest style gains do not close either missing style gate and reduce meaning passes by four.
- Interpretation: The run is complete as an experiment with a negative acceptance result. The random review samples differ across iterations and include different numbers of judge failures, so their category counts cannot be treated as matched comparative error rates. Unreviewed judge-passed outputs are not manually certified; no unseen generalization or release readiness is established.
- Evidence path: All per-iteration summaries/reviews and exact call records cited above. Changes remain uncommitted; verified iteration commits are `[]` because the recorded index-lock denial blocks staging.

## Iterations

### Iteration 1: 2026-12-15T04:52:02.382Z

- Hypothesis: H1.
- Source commit: `779b93cef3e20e13a191cf88ad37982508d0560e` plus recorded working-tree changes.
- Files or configs changed: `tutor-system/src/services/prompts/tutorVoicePrompt.ts` replaces constrained copy-editing with natural rewrite instructions and invented examples; new run harness adds authenticity and restructuring evaluation. Temperature remains 0.5.
- Commands: Planned Command 2 executed as Command 8; complete score/summarize commands were not run because generation failed.
- Results: Result 2; prerequisite prompt/engineering checks in Result 1.
- Decision: Reject this candidate for execution validity; behavioral hypothesis inference is inconclusive because 720/720 requests failed before a model output.
- Revision note: The author adds the literal word `JSON` before the requested output shape. This changes each prompt's word count by one, with all substantive voice guidance and settings held constant. Iteration 2 is planned to preflight one generation before the full set. Iteration 1 counts toward the owner's six-iteration budget.
- Iteration commit: None supplied.

### Iteration 2: 2026-12-15T04:55:17.648Z

- Hypothesis: H1.
- Source commit: `779b93cef3e20e13a191cf88ad37982508d0560e` plus recorded working-tree changes.
- Files or configs changed: `tutor-system/src/services/prompts/tutorVoicePrompt.ts` adds `JSON` before the required output shape; behavioral instructions, three invented examples per voice, and temperature 0.5 are unchanged from i1.
- Commands: 9–11.
- Results: Result 3.
- Decision: Reject; the full-set meaning, protective meaning, classmate authenticity, and Guard-score non-regression gates fail. Independent review is still required and may identify additional critical failures; its pending status does not alter the existing rejection.
- Revision note: Planned i3 strengthens preservation of every clause, offers, credit, tense/modal words, and speech-act count; retains each entire safety stop exactly while restyling the remainder; and requests Peer recasting throughout. The same invented examples remain except that the charger example's stop is retained exactly. Temperature stays 0.5. The refined H1 prediction is that stronger preservation reduces omissions without losing authentic restyling; no i3 outcome is yet claimed.
- Iteration commit: None supplied.

### Iteration 3: 2026-12-15T05:04:38.158Z

- Hypothesis: H1, refined after i2 to strengthen clause and act preservation while retaining natural restyling.
- Source commit: `779b93cef3e20e13a191cf88ad37982508d0560e` plus recorded working-tree changes.
- Files or configs changed: `tutor-system/src/services/prompts/tutorVoicePrompt.ts`, with the preservation changes recorded in Result 4. Temperature remains 0.5.
- Commands: Generation recorded `2026-12-15T04:59:06.275Z` to `2026-12-15T04:59:42.002Z`, exit 0; [generation metadata](raw/i3/raw/executions/development-ecological-candidate-1797310782002.json). Scoring recorded `2026-12-15T05:00:03.943Z` to `2026-12-15T05:01:23.938Z`, exit 0; [score metadata](raw/i3/raw/executions/development-ecological-score-1797310883938.json). Exact shell commands are recorded in the dated correction below.
- Results: Result 4; the summary timestamp is `2026-12-15T05:04:38.158Z`.
- Decision: Reject/incomplete; execution, coverage, Guard availability, overall meaning, and Peer authenticity gates fail, with independently confirmed critical semantic defects.
- Revision note: Planned i4 restates each speech act, preserves question answer-space and presuppositions plus definitions/causal relations, and gives Guard a standalone exact-copy JSON policy. Temperature remains 0.5. The harness adapter will be repaired and tested before i4 while preserving the i3 snapshot; this is a declared evaluation-execution factor change, not a production retry-policy change. No i4 result is claimed.
- Iteration commit: None; the previously recorded index-lock restriction remains.

### Iteration 4: 2026-12-15T05:10:07.192Z

- Hypothesis: H1, refined to retain question answer-space, presuppositions, definitions, and causal relations without suppressing voice variation.
- Source commit: `779b93cef3e20e13a191cf88ad37982508d0560e` plus recorded working-tree changes.
- Files or configs changed: `tutor-system/src/services/prompts/tutorVoicePrompt.ts`; evaluation-only repair to `run.cjs`, `summarize.cjs`, `prepare.cjs`, and new `runner-repair.test.cjs`, as documented in [harness-repair.json](harness-repair.json). Production parser/retry policy and temperature 0.5 remain unchanged.
- Commands: 12–14.
- Results: Result 5.
- Decision: Reject; protective meaning, Peer authenticity/restructuring, the tutoring opening slice, and zero-critical-failure gates fail despite passing overall meaning and restored full execution.
- Revision note: Planned i5 retains modal/degree words literally, preserves request actors, and requests fresh classmate wording throughout. The three neutral invented scenarios remain, with examples expanded to illustrate dry-soil negation and the recipient of a replacement request. Temperature remains 0.5. Prompt audit is pending; no i5 outcome is claimed.
- Iteration commit: None; the recorded index-lock restriction remains.

### Iteration 5: 2026-12-15T05:17:26.614Z

- Hypothesis: H1, refined with literal modality/degree and actor preservation plus more explicit fresh Peer wording.
- Source commit: `779b93cef3e20e13a191cf88ad37982508d0560e` plus recorded working-tree changes.
- Files or configs changed: `tutor-system/src/services/prompts/tutorVoicePrompt.ts`; temperature remains 0.5. Invented examples remain in the three original neutral scenarios, with negation and recipient detail added. Prompt and example changes occur together, so their separate effects are not identified.
- Commands: 15–17.
- Results: Result 6.
- Decision: Reject; Peer authenticity/restructuring and zero-critical-failure gates fail despite improved overall and protective meaning scores.
- Revision note: Final i6 changes only `TUTOR_VOICE_SETTINGS.temperature` from 0.5 to 0.8, holding prompt SHA-256 `b080682e79988dc722f9252eecb72255a46635cf8db28dccb1a1ff4083f081eb` fixed. The conditional H1 prediction is that added sampling variation may overcome conservative Peer rewriting without reopening critical semantic defects. This isolates the setting change relative to i5; no i6 result is claimed. The failed i1 consumes one of the six authorized slots, so i6 is the final iteration.
- Iteration commit: None; the recorded index-lock restriction remains.

### Iteration 6: 2026-12-15T05:24:08.639Z

- Hypothesis: Conditional H1 temperature comparison: more sampling variation with the same prompt may improve conservative Peer rewriting while retaining meaning.
- Source commit: `779b93cef3e20e13a191cf88ad37982508d0560e` plus recorded working-tree changes.
- Files or configs changed: `tutor-system/src/services/aiService.ts`, `TUTOR_VOICE_SETTINGS.temperature` 0.5 → 0.8. The prompt, examples, inputs, judge, and harness remain fixed against i5.
- Commands: 18–20.
- Results: Result 7.
- Decision: Reject; Peer authenticity/restructuring and zero-critical-failure gates remain unmet.
- Revision note: All six authorized iteration slots are consumed, including i1's failed provider validation. The executor restores temperature 0.5 and provisionally retains i5 because it has the highest observed meaning score and uses the lower authorized temperature. This is best-candidate retention, not acceptance. Final TypeScript/Jest verification is in progress; no further model iterations are planned.
- Iteration commit: None; the recorded index-lock restriction remains.

## Corrections And Deviations

- 2026-12-15T04:48:42Z: The executor observed HEAD `779b93cef3e20e13a191cf88ad37982508d0560e`; the user request named `4c43a02d`. Candidate snapshots and diagnostic comparisons must use the observed source state and identify any later changes explicitly.
- 2026-12-15T04:50:00Z: The executor reports a premature harness invocation, `rtk proxy env VOICE_ITERATION=i1 node --test evals/promptfoo/voice-stage/2026-12-14-voice-iterations-2/harness.test.cjs`, before preparation. It exited 1 with `ENOENT` for `raw/i1/raw/cases-development-ecological.json`; no assertions executed. The command timestamp and durable output path are Unknown and requested from the executor before a complete execution record can be added. The planned remedy is to prepare first and rerun the harness; this is a setup-order error, not a candidate behavior result.
- 2026-12-15T04:52:00Z: [initial-verification.json](initial-verification.json), recorded at `2026-12-15T04:51:25Z`, now preserves the premature harness command, exit status, and exact failure. Its command start timestamp was not captured. This resolves the missing durable evidence path, while retaining the timing limitation.
- 2026-12-15T04:57:40Z: The executor reports `rtk proxy git add tutor-system/src/services/prompts/tutorVoicePrompt.ts evals/promptfoo/voice-stage/2026-12-14-voice-iterations-2/.gitignore evals/promptfoo/voice-stage/2026-12-14-voice-iterations-2/README.md` exited 128: `Unable to create /Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram/.git/worktrees/tutor-voice-stage/index.lock: Operation not permitted`. The command-start timestamp was not captured. No commit was created; the user authorizes leaving the result uncommitted when sandbox-blocked.
- 2026-12-15T05:05:16Z: The executor initially told the reviewer that i3 had 720 successes before checking, then corrected this to 665 successes and 55 unavailable Guard outputs. The final [i3-review.json](i3-review.json) makes this distinction. The summary's `guard_byte_identity.changes` contains null output rows; these are not observed Guard rewrites. The forthcoming error-aware summary change must preserve the original i3 evidence and distinguish availability from text identity.
- 2026-12-15T05:07:19Z: Exact i3 shell commands are now confirmed below. The first two phase runners exited 0 despite the retained output errors. The summary command exited 0 after the harness repair; its generation/score evidence was not rerun or relabeled. The earlier unknown redirection/summary-exit note is resolved.

```bash
rtk proxy env VOICE_ITERATION=i3 node evals/promptfoo/voice-stage/2026-12-14-voice-iterations-2/run.cjs candidate --num-workers 24 > evals/promptfoo/voice-stage/2026-12-14-voice-iterations-2/raw/i3-candidate.log 2>&1
rtk proxy env VOICE_ITERATION=i3 node evals/promptfoo/voice-stage/2026-12-14-voice-iterations-2/run.cjs score --num-workers 24 > evals/promptfoo/voice-stage/2026-12-14-voice-iterations-2/raw/i3-score.log 2>&1
rtk proxy env VOICE_ITERATION=i3 node evals/promptfoo/voice-stage/2026-12-14-voice-iterations-2/summarize.cjs
```

- 2026-12-15T05:07:19Z: [harness-repair.json](harness-repair.json), created `2026-12-15T05:05:29.700Z`, records the i4-onward adapter repair. `run.cjs` captures the voice boundary only once and preserves actual-decision metric applicability for errors. `summarize.cjs` treats null responses as unavailable for diversity and retains missing/error denominators, with analysis hashes recorded separately from generation freeze. The prior harness is preserved in `raw/harness-before-repair/`. The actual runner/production repair-path test, inherited harness parity tests, and i3 error-aware summary all exited 0. Exact test commands are in the repair artifact; no provider calls, saved scores, or saved outputs were repeated or changed.
- 2026-12-15T05:19:22Z: [i5-prompt-audit.json](i5-prompt-audit.json) records a pre-execution example correction: the original after-example presupposed that a pot was small despite a tentative `might` clause. The author changed its second clause to “Its size alone doesn't explain the dry soil.” The superseded preflight hash `0a0ed573aa8a0cc31dae08e17eb1434ab3609f27032c3fcdbbf8d7234448ffe7` is preserved under `raw/i5-preflight/` without generated outputs. The final audited/frozen i5 hash is `b080682e79988dc722f9252eecb72255a46635cf8db28dccb1a1ff4083f081eb`; this avoids treating the unrun preflight as a scored candidate.
- 2026-12-15T05:31:11Z: Canonical Results address changed from `evals/promptfoo/voice-stage/2026-12-14-voice-iterations-2/experiment_log.md` to [report.md](report.md), now present and reviewed. The log remains intact as the detailed provenance record.

## Analysis Notes

- 2026-12-15T04:48:42Z: The owner's new classmate-voice and restructuring metrics directly address the prior surface-edit failure. Their values cannot be inferred from the preceding connector-based diversity results.
- 2026-12-15T04:52:00Z: Initial Jest command evidence is saved in [initial-verification.json](initial-verification.json): `rtk proxy env OAI_MODEL=qwen3.8-flash CI=true npm test -- --watchAll=false src/services src/__tests__ src/contexts --silent`, run from `tutor-system/`, exited 0 with the Result 1 counts. The exact execution timestamp was not captured; the evidence record timestamp is `2026-12-15T04:51:25Z`. This is an initial check, not completion of planned final Command 6.
- 2026-12-15T04:52:00Z: The independent prompt audit at `2026-12-15T04:49:02Z` is clear for SHA-256 `6d8f290606d22d69eee4b0ae355efe1152205e2f02f63a13b8a5c9848a06894e`. A minor finding that the Peer prompt omitted the contract's at-most-one-emoji limit was resolved before this hash was approved. The freeze is still being prepared after a deterministic-normalization fix; no model calls are claimed at this point.
- 2026-12-15T04:52:00Z: Canonical Results address changed from `Not produced` to this log after setup evidence became available. Candidate score and raw model-output inventories remain pending.
- 2026-12-15T04:57:40Z: The executor reports i3 preparation completed with 720 verified baseline drafts and 3,245 verification entries; Peer/Adult/Guard prompts are 333/317/174 words. Independent prompt review is pending. These are preparation facts, not i3 behavior results.
- 2026-12-15T05:05:16Z: The completed [i2-review.json](i2-review.json), created `2026-12-15T04:57:33.211Z`, resolves Result 3's pending review note. Its fixed sampling rule sorts edited outputs by `SHA256(voice-iterations-2-manual|iN|generation_id)` and takes the first 40, then unions all meaning failures. For i2 this covers 84 unique comparisons from 551 edited outputs plus all 47 meaning failures. It records 23 certainty/claim and 19 act-change category incidences, zero actor/honesty/dropped-stop/Guard-change incidences, and ten judge-passed manual failures (not all are critical-category findings). All 153 Guard outputs remain exact. The verdict is `changes_required`; original judge scores remain unchanged, including contested losses of praise or the word Stop where the credited action/firm prohibition remains.
- 2026-12-15T05:07:19Z: The executor reports i4 prepared with Peer/Adult/Guard prompts of 320/312/40 words. The candidate generation is running under the repaired frozen harness and the same temperature 0.5. No i4 score is yet recorded.

- 2026-12-15T05:25:26Z: Six-iteration conclusion: no candidate passes every declared gate. The main tradeoff in this run is observed rather than presumed: i2 has stronger Peer authenticity/restructuring but lower meaning, while i5's stronger preservation reaches 713/720 judged meaning and complete protective/Guard meaning but only 136/284 authentic Peer replies and 120/284 restructured Peer replies. Independent review finds critical misses even in the high-meaning candidates. Retaining i5 is a judgment under the finite budget, not a claim of general superiority across all metrics or acceptance.
- 2026-12-15T05:27:07Z: Final [independent-selection-review.json](independent-selection-review.json) confirms i5 retention at 0.5 with verdict `no_accepted_candidate`. Commands 21–22 complete the requested final engineering verification; no new TypeScript diagnostics and the full requested Jest selection passes. The production prompt remains the i5 text, with its recorded failed gates and manual critical findings. This closes the provisional selection/verification notes above. The human-facing report is being assembled from these preserved results; this log remains the canonical evidence index until that report exists.
- 2026-12-15T05:31:11Z: Final artifact closure: [report.md](report.md) provides the conclusion, iteration comparison, complete final prompts and word counts, ten representative paired examples, remaining failures, judge-strictness findings, and verification evidence. [acceptance.json](acceptance.json) records `failed`, retained i5, the exact unmet gates, all six consumed iteration slots, and commits `[]`. The [documentation update record](../../../../tutor-system/docs/doc_update_record/documentation_update_record_v2026_12_15_tutor_voice_refinement_2.md) links the retained runtime to the evidence. The executor verified the final prompt hash `b080682e79988dc722f9252eecb72255a46635cf8db28dccb1a1ff4083f081eb` and restored temperature 0.5 against the i5 freeze. Experiment and artifact delivery are complete; behavior acceptance remains failed, and the preserved candidate is not a release-readiness claim.

## Next Research Directions

### Direction 1: Can whole-response restyling improve authenticity without altering vulnerable semantic details?

- Motivating evidence: The preceding copy-edit policy retained meaning numerically but failed the owner's intended voice outcome; more permissive rewriting may expose uncertainty, speech-act, and actor errors.
- Factor to change: Natural rewording guidance and invented structural examples.
- Factors to hold constant: Fixed drafts, target model, temperature 0.5 initially, production input/retry boundaries, and frozen judges.
- Evaluation: Every RQ1 gate on the full development set, plus independent random edited-output review and all meaning failures.
- Priority: High; this is the preregistered H1 mechanism.

### Direction 2: If semantic preservation holds but variety fails, does temperature 0.8 improve the same prompt?

- Motivating evidence: The owner permits 0.5 or 0.8 and prefers the lowest passing value; this run has no temperature comparison yet.
- Factor to change: Voice temperature only, 0.5 to 0.8.
- Factors to hold constant: Selected prompt, fixed drafts, all other model settings, and evaluation definitions.
- Evaluation: Full-set authenticity, restructuring, diversity, and meaning gates with independent review.
- Priority: Conditional on observed failures; a passing 0.5 candidate makes this comparison unnecessary.

### Direction 3: Can clearer semantic units preserve meaning while allowing the same voice model to rephrase whole sentences?

- Motivating evidence: i5/i6 retain critical act, claim, and disclosure defects despite explicit prose constraints; i2's broader edits improve style but increase loss. The present run does not isolate whether the failure comes from content tracking or conflicting rewrite instructions.
- Factor to change: In a separately authorized experiment, compare a compact explicit content-unit representation or different constraint organization with the current prompt, changing one factor at a time.
- Factors to hold constant: Model and temperature initially, draft set, judge definitions, critical categories, and independent review procedure. Any proposed input-contract change requires separate approval and is outside this run.
- Evaluation: The same full-set joint gates, with particular attention to offers, question answer-space, modal scope, and honest disclosures; require independent new cases before claiming generalization.
- Priority: Conditional research hypothesis, not an established remedy or an inference that existing evaluation is impossible.
