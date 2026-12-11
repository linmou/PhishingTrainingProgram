# Candidate13 bounded screen results

Intent: record the six-case context-first screen, actual expenditure and reproducible evidence before another prompt revision.

Updated: 2026-12-09 UTC. Run source base: `c532b7bce9f311601bd493a34ea6810169cacc9d` plus the frozen experiment-local patch and unchanged `screen-replay.cjs`. **H10 rejected:** the photo-check contextual answer is repaired and the iTunes bare-agreement fix is retained, but `movie-publish-afterwards` point 1 regresses from candidate12's `initial_signal` back to `demonstrated_understanding`.

## Results

| Measure | Saved candidate08/qwen3.8 baseline | Saved candidate12 | Candidate13 |
| --- | ---: | ---: | ---: |
| Correct whole-point events / all points | 24/27 | 26/27 | 26/27 |
| False covered | 2 | 0 | 1 |
| Missed covered | 1 | 1 | 0 |
| Invalid or missing final outputs | 0 | 0 | 0 |

The unchanged references score all configured points across the six full-history cases. `itunes-bare-no` point 0 remains `no_event` (matching reference `no_event`, versus baseline `demonstrated_understanding`). `location-photo-check` point 1 changes from `no_event` (in both baseline and candidate12) to the reference `demonstrated_understanding` (member votes: `demonstrated_understanding`, `initial_signal`, `demonstrated_understanding`). However, `movie-publish-afterwards` point 1 changes from candidate12's `initial_signal` back to `demonstrated_understanding` in all three internal votes, versus reference `initial_signal` (unresolved relative to baseline `demonstrated_understanding`, regression relative to candidate12). All three ordinary/control cases remain correct and unchanged. Point indices here are zero-based.

Inspecting the saved calls isolates why `movie-publish-afterwards` regressed: `CANDIDATE-13-PATCH.json` replaced the explicit step `For each relevant item, first name its minimal actual requirement from area_text; then map each required component to a short owned learner quote or mark it missing; then select the event.` with `Then cite relevant earlier evidence from this same learner. For each relevant item, map that combined evidence to its actual requirements...`. Without first naming each minimal requirement from `area_text`, all three candidate13 votes paraphrased KP2's observation requirement (`"THIS FRIDAY" announces Ethan’s visit in advance and reveals when he expects to be away from home`) as `recognizing that advance notice reveals absence` and accepted the learner's earlier `because someone could find you there` as complete.

This fails the preregistered H10 requirement to achieve 27/27 correct whole-point decisions with zero regressions from saved candidate12 or baseline. The cases are exposed development regressions; one repetition and reuse of an earlier baseline leave temporal provider variation uncontrolled. No new baseline, candidate12, or judge API calls were made.

## Execution and expenditure

Freeze and run commands in [experiment_log.md](experiment_log.md) executed on `2026-12-09T03:03:49Z`–`03:04:03Z` before session interruption; `screen-replay.cjs report` executed at `2026-12-09T06:59:38.956Z` on resume, using Node `v22.12.0` and the existing provider configuration. Freeze: `2026-12-09T03:03:49.111Z`; candidate receipt bounds: `2026-12-09T03:03:53.473Z`–`2026-12-09T03:04:03.301Z`; report: `2026-12-09T06:59:38.956Z`. These are artifact/receipt times, not exact process launch/exit timestamps, which were not captured.

All six candidate jobs completed with 18 provider requests, zero repairs and zero dispatch-uncertain reservations, within the 36-call cap (36 cumulative provider requests across candidate12 and candidate13, within the 54-call combined maximum). Actual response usage sums to **70,056 prompt tokens + 3,783 completion tokens = 73,839 total tokens** across all 18 response receipts. No dollar estimate was measured. Five mechanical harness tests in `screen-replay.test.cjs` pass after resume; these do not measure semantic accuracy. [Independent review](CANDIDATE-13-REVIEW.md) cleared the frozen screen before calls.

The sole experimental change from candidate12 is replacing one output-instruction sentence in the system prompt as specified in `CANDIDATE-13-PATCH.json`. qwen3.8-flash, temperature 0, max_tokens 2400, thinking disabled, JSON output, three internal votes, two format attempts, one transport attempt and 90,000 ms timeout remain fixed. Full inventories, histories, gold references and reducer remain fixed. No runtime component-evidence fields were implemented or tested.

## Evidence and identity

Results address: [raw/screen-13/report.json](raw/screen-13/report.json). Raw directory: `/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/tutor-progress-prompt-repair/evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/screen-13`. Run ID: `screen-13`. The 45 raw files total 4,678,551 bytes. Inventory SHA-256 is `7401a9803d7243e7f04e1fbbd7747239919e5f4564adb002d185198c11db57d7`, over sorted recursive files serialized as `sha256 + space + byte_size + space + path_relative_to_screen-13 + newline`.

| Identity | SHA-256 |
| --- | --- |
| Frozen fingerprint | `d1ca698720a5a54269bfbba895c050a5211831fd106a0da28468642ab60c85ee` |
| frozen.json bytes | `a88f2c0bdfcaa5e5fb57de4a1c4e61796211a1db085e1c64205e30c80f93b861` |
| report.json bytes | `08e8b1247f682833a888427991a60793a99a8ffb6761b2a9181d07a8b7738e28` |
| Selected cases | `64779bc2881afaa9fe119608560300194e8ee2bda5aba9d276fb95909385f95c` |
| Baseline prompt bundle | `2ba3b0cf88c7a0726ec06ec83d8ed3761102f4b04cc678fd11d0e075e826d976` |
| Candidate prompt bundle | `1fec7e93b930bdd4d3895f39c06a4ea580fc73d99f3fdcefa64adc6fcb6fa56c` |

Full input-output pairs are preserved in `frozen.json`, `candidate/<case-id>.json` and `provider-attempts/<slot>.{request,response}.json`; frozen baseline entries retain the original saved receipt paths/hashes and receipt contents. `candidate/movie-publish-afterwards.json` and `candidate/location-photo-check.json` preserve all member votes and explanations.

## Next research direction

Combine candidate13's context-first proposition and category sentence (which recovered `location-photo-check`) with candidate12's preserved component-by-component mapping sentence (`For each relevant item, first name its minimal actual requirement from area_text; then map each required component to a short owned learner quote or mark it missing; then select the event.`, which prevented the `movie-publish-afterwards` false-covered regression). Preregister and independently review before running on the same six-case screen with no new baseline/judge calls.
