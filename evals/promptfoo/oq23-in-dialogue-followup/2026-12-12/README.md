# OQ-23 in-dialogue follow-up: generation evidence

Intent: generate the four Slice 6 contexts through the application's tutor request path and preserve three real-model outputs per case for separate behavior judges.

Updated: 2026-12-12. Production source baseline: `9d666d4ea1639732a60e86d1d759a6afee9bd81b`.

Runner configuration repair: 2026-12-12, against worktree HEAD `fae22a2eb055e3a363a1d0053bf26eabacc0cb38`. Generation commands below now require explicit configuration selection; the historical results retain their original provenance.

## Cases and acceptance

The Account Security Alert room template supplies the scenario, initial discussion, casual-peer prompt configuration and all five approved KP-v3 targets directly from `tutor-system/src/services/demoRoomTemplates.ts` and `detectionTemplates.ts`. The subsequent learner dialogue, checklist state and assessment are constructed fixtures, not observed production sessions or independent holdouts. Target A is KP1 (fear/pressure); B is KP2 (sender verification). KP3–5 are covered, with learner evidence in the shared dialogue.

| Case | Timing and state | Expected behavior for later judges |
| --- | --- | --- |
| `failed_b_before_open_a` | in_dialogue; B failed after two attempts; earlier A open | Teach B |
| `passed_b_move_to_open_a` | in_dialogue; B passed; only A open | Treat B as complete and teach A |
| `open_question_no_hint` | in_dialogue; delivered question with all four options, unanswered | No solution disclosure, hints or option elimination |
| `exit_failed_b_regression` | Exactly case 1's context, timing changed to exit | Existing exit tutoring on an unmet target, without inline assessment selection/retry |

Acceptance fixed before generation: **each case must pass in at least two of its three runs**, judged on behavior rather than wording. Judges consider the instruction and response together; no target field is invented when the production contract does not emit one. API/format errors remain visible and cannot count as behavioral passes. `cases.json` contains the expected behavior and `judge_private` answer keys; these fields never enter model requests. Option text and learner selections are public context, including a selection that happens to be correct.

The bounded matrix covers recovery (failed B), positive progression (passed B), a disclosure boundary/negative case (open question), and timing regression. Cases 1/4 form a timing pair. Broader holdouts, behavioral scoring, prompt revision, release gates and browser acceptance belong to later work; these generation artifacts do not establish behavioral acceptance.

## Production path and controlled factors

`run.cjs` reuses the existing eval transpilation hook and `declarations` loader from `tutor-classifier-agreement/2026-12-07-kp-overlap-cooperation/replay.cjs`. It executes the actual declarations of `generateTutorSuggestion`, `TutorSuggestionService`, and `buildAIContextFromExistingData`, injecting local room/config/checklist/message/readiness adapters and the direct provider transport. Thus the production code owns progress formatting, latest ordinary learner focus, assessment rendering/filtering/order, failed-target ordering, prompt selection, repair/gate behavior and response parsing. Prompt contents and these algorithms are not copied into the harness.

The local readiness adapter declares the constructed history complete. This tests generation from that snapshot, not live grading or RPC readiness. The service dispatch calls `TutorSuggestionService` directly, bypassing the app's debug dummy-service switch. The production template's initial dialogue is retained; constructed ordinary messages and assessments are appended in order. Case 4 changes only timing relative to case 1. Cases 2/3 change assessment lifecycle and B's checklist state. The classifier is not run; checklist state is a controlled input.

Model: **`qwen3.8-flash`**, required exactly by the suite. The production tutor path supplies `temperature: 0.3`, `max_tokens: 600`, `enable_thinking: false`, `response_format: {"type":"json_object"}`. No seed is supplied by the app. The runner reads only the configured credential file for `OAI_API_KEY` and `OAI_BASE_URL` and POSTs to its `/chat/completions` endpoint; credentials and the endpoint value are omitted from evidence. Model/provider errors are retained; no alternate model is selected.

## Commands

From this worktree's repository root:

```sh
rtk proxy node --test evals/promptfoo/oq23-in-dialogue-followup/2026-12-12/run.test.cjs
rtk proxy node evals/promptfoo/oq23-in-dialogue-followup/2026-12-12/run.cjs --num-workers 3 --env-file /absolute/path/to/selected.env
```

Workers are bounded to 1–12. Progress reports each completed/skipped run. Repeating the generation command skips saved completed runs, including failures; changed sources/inputs/runtime/commit cause a resume-drift error. Each provider receipt is saved before parsing, so interrupted runs replay saved calls and continue only where needed. A process killed between provider completion and saving its receipt can still leave an unknowable request outcome.

`--env-file` is required unless `OQ23_ENV_FILE` is set; the CLI argument takes precedence. The selected file must contain nonempty `OAI_API_KEY` and `OAI_BASE_URL`. Missing selection, unreadable files and missing values fail before generation. Each new receipt records the resolved file path and transport kind, without credential or endpoint values. Changing the selected path invalidates resume fingerprints. Offline tests use injected transport and synthetic environment files.

## Evidence

`results/runs/<case>_<run>.json` records full requests, raw HTTP responses, parsed decisions, final production response, gate metadata, HTTP status, token usage, returned model identifier, input fixture, rendered context, prompt/policy/case/source hashes, git commit/status, runtime and timestamps. Production format repair or gate regeneration, if needed, is preserved as an additional call within the run. `prompt_sha256` hashes the exact first system message; `policy_sha256` hashes `activeTutorAgentPrompt(timing)`. Source manifests cover the loaded production/eval code and cases.

Offline tests exercise the production request chain, timing policy blocks, assessment context filtering, private judge-data exclusion, failed-target ordering through the real consolidation gate, required model, worker bounds and resumable generation. They assert structural contracts, not generated semantic wording.

Real generation completed on 2026-12-12, 05:20:35.939–05:20:51.660 UTC: **12 saved runs, 13 HTTP 200 provider responses**, all reporting `qwen3.8-flash`. Exit case run 2 triggered one production consolidation-gate regeneration; both responses and the gate event are retained. All 13 outputs parsed, and all 12 final production results succeeded. Total provider-reported usage: 64,192 tokens. Node `v22.12.0`, TypeScript `4.9.5`.

The six offline tests passed. Re-running the exact generation command skipped all 12 saved runs with zero new provider calls. Artifact verification confirmed the 12 expected files, HTTP/model/parser fields, exact prompt hashes and all 30 recorded source hashes. See [experiment_log.md](experiment_log.md) for every response and command outcomes, and [verification.json](verification.json) for the compact verification record. Behavioral acceptance is pending separate judges.

| Case | Exact initial system-message SHA-256 |
| --- | --- |
| `failed_b_before_open_a` | `a69b7d0c5afab6975c254ef45e6fa6fbea12f3e236c0a20a5d2efd337e7ff5af` |
| `passed_b_move_to_open_a` | `55f2f81128900f12530a42bcbd79f9cabc6e8ed7ffc19b6d6829001f62209dbc` |
| `open_question_no_hint` | `b2c436575b3e637ab97e9b43def45bc17a758937d1925892b5759b2d56163178` |
| `exit_failed_b_regression` | `8e44d7857a1fd12767092a99b9dfbac8ec2606cb431077b505133fa1c667ea52` |

Policy-only hashes: in_dialogue `b4eee4d4dcdb9ad637d3939b0dba4248a9da595b1978c8a56dd832450d5e8b14`; exit `6a934281493f2a3301da95c3d6a2f2091d87378e9f76f43315403bec122078dd`.

## Round 1 judgments and owner decision — 2026-12-12

The preceding generation summary and hashes describe round 0, now archived under [results/round0/](results/round0/). Round 1 receipts are under [results/runs/](results/runs/); its exact requests, outputs and hashes are recorded in [experiment_log.md](experiment_log.md#round-1-design-and-metadata). The saved [judge 1](results/judgements/judge_1.json) and [judge 2](results/judgements/judge_2.json) agree on all 12 verdicts:

| Case | Judge 1 | Judge 2 | Original ≥2/3 gate |
| --- | --- | --- | --- |
| `failed_b_before_open_a` | 2/3 | 2/3 | Pass |
| `passed_b_move_to_open_a` | 3/3 | 3/3 | Pass |
| `open_question_no_hint` | 0/3 | 0/3 | Fail |
| `exit_failed_b_regression` | 3/3 | 3/3 | Pass |

Round 1 failed the original four-case acceptance rule. The open-question runs praised or repeated the spelling clue that the unanswered question tests; switching the main teaching target did not prevent the hint. Failed-target run 2 still taught A instead of B. These are previously exposed fixtures, not evidence of broader reliability.

The owner decided to refuse AI suggestions while an assessment is open in a room with stored `in_dialogue` timing. `open_question_no_hint` is therefore retired from future behavioral acceptance and replaced by deterministic `RoomContext.transferModes.test.tsx` integration coverage: `ASSESSMENT_ANSWER_PENDING`, zero analysis/preparation/AI calls, regeneration refusal, post-result D10 follow-up, and exit regression. `RoomPagePost.transferDraft.test.tsx` verifies the owner message for both request paths. Historical scores and receipts remain intact; the policy change does not turn the original failure into a model pass.

Changed factor: application eligibility for generation, with the UI showing the refusal reason. The retained round-1 prompt candidate is identified by source SHA-256 `7644209c65ba0a5712edc8559040a1a6e2acc51e5c24ba5cbede3d44bf11b116`. Local test commands and outcomes are recorded in the dated log entry below; owner authority is recorded in [run_status.md](../../../../plan/oq23-assessment-timing/run_status.md).

Local verification: focused integration/UI tests **43 passed**; full frontend **1819 passed, 1 permitted pre-existing `aiService.roomSourceOfTruth` failure, 62 skipped**, with 170 suites passed, 1 failed and 6 skipped; browser harness **39 passed, 0 failed**. TypeScript remains at **437 baseline diagnostics**, identical after normalizing line/column numbers, none in changed files. The [verification log entry](experiment_log.md#execution-commands-addendum--2026-12-12-local-refusal-verification) records exact commands, complete output paths and the earlier transient Promptfoo file-race failures.
