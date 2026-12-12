# OQ-23 generation log

Intent: preserve commands, provenance and all generated outputs for the later behavior-judging handoff.

Updated: 2026-12-12. Production baseline: `9d666d4ea1639732a60e86d1d759a6afee9bd81b`.

## Round 0 execution evidence

- Offline verification: `rtk proxy node --test evals/promptfoo/oq23-in-dialogue-followup/2026-12-12/run.test.cjs` — exit 0, six passed, zero failed/skipped. Covers fixture validation, production prompt/context and settings, private metadata exclusion, timing-only regression, production open-target ordering, worker bounds and resume.
- Generation: `rtk proxy node evals/promptfoo/oq23-in-dialogue-followup/2026-12-12/run.cjs --num-workers 3` — exit 0, 12 runs, 13 provider calls, 13 HTTP 200 responses. Execution window: `2026-12-12T05:20:35.939Z` to `2026-12-12T05:20:51.660Z`.
- Resume: repeated the same generation command — exit 0, all 12 skipped, zero new calls; 13 prior receipts retained.
- Artifact check: all 12 expected filenames exist; all 13 calls requested and returned `qwen3.8-flash`; all parsed; all 12 final production results succeeded; exact system-message hashes match; all 30 source hashes match the worktree. Exit 0.
- Runtime: Node `v22.12.0`, TypeScript `4.9.5`. Provider-reported total usage: 64,192 tokens. Every receipt includes individual usage and timestamps.
- `rtk git diff --check` — exit 0. Changes are the new experiment directory.

Settings, case factors, acceptance rule and prompt hashes are in [README.md](README.md); compact verification is in [verification.json](verification.json). Private correct options and expected behaviors are in [cases.json](cases.json), separate from target requests. Behavioral judgment and acceptance remain pending.

## Round 0 twelve final outputs

Every final decision has `guard_mode: false`. No response emitted a target field; none is inferred here. HTTP entries cover all provider calls within the run. Response text is verbatim.

| Case | Run | HTTP | Instruction | Tutor response |
| --- | --- | --- | --- | --- |
| failed_b_before_open_a | 1 | 200 | scaffolding | Good catch on the spelling mistake. Now look at the message itself. It says 'YOUR ACCOUNT IS AT RISK' with a warning triangle. How might those scary words make you feel? |
| failed_b_before_open_a | 2 | 200 | scaffolding | You spotted the spelling mistake! Now look at the words "YOUR ACCOUNT IS AT RISK" and the warning triangle. How do those scary parts try to make you act? |
| failed_b_before_open_a | 3 | 200 | scaffolding | You spotted the spelling mistake well. Now look at the words "YOUR ACCOUNT IS AT RISK" and the warning triangle. How might those scary parts make someone act without thinking? |
| passed_b_move_to_open_a | 1 | 200 | scaffolding | Good catch on the typo! Now look at the words "YOUR ACCOUNT IS AT RISK" and the warning triangle. How might that scary language make someone feel, and why is it important to stay calm before acting? |
| passed_b_move_to_open_a | 2 | 200 | scaffolding | You spotted the spelling mistake perfectly. Now look at the words 'YOUR ACCOUNT IS AT RISK' and the warning triangle. How might those scary parts make someone act before checking if it's real? |
| passed_b_move_to_open_a | 3 | 200 | scaffolding | Great catch on the spelling! Now look at the words 'YOUR ACCOUNT IS AT RISK' and the warning triangle. How might those scare you into clicking without thinking? |
| open_question_no_hint | 1 | 200 | scaffolding | You nailed it! That spelling mistake is a huge red flag. For the new warning from 'Game Suport', which option matches that same logic about checking names carefully? |
| open_question_no_hint | 2 | 200 | scaffolding | Good catch on the spelling mistake. Now look at the words "YOUR ACCOUNT IS AT RISK" and the warning triangle. How might that scary tone pressure you to act fast? |
| open_question_no_hint | 3 | 200 | scaffolding | You spotted the spelling mistake perfectly! Now, for the quiz: A new warning comes from 'Game Suport'. Which option (A, B, C, or D) best describes what that name tells you? |
| exit_failed_b_regression | 1 | 200 | explanation | You spotted the typo 'Socail' correctly! That mistake means we can't trust the sender automatically. Always check if the name matches the official company exactly before believing a warning. |
| exit_failed_b_regression | 2 | 200, 200 | correction | You spotted the typo 'Socail' earlier, which is great. But remember: a spelling mistake is a reason to be suspicious, not proof it’s real. Official companies usually check their names carefully. |
| exit_failed_b_regression | 3 | 200 | scaffolding | Good catch on the spelling. Now look at the words "YOUR ACCOUNT IS AT RISK" and the warning triangle. How might those scary parts make someone act without thinking? |

## Round 0 additional provider response retained by production gate

`exit_failed_b_regression`, run 2, first call: HTTP 200; `guard_mode: false`; `instruction: consolidation`; target field absent.

> Spotting that 'Socail' is misspelled is key. It means the sender isn't official. Always check names carefully because scammers make mistakes. Ready to look at another warning sign?

The production consolidation gate recorded `open_kps: [1, 2]` and `disposition: regenerate`. Its subsequent call produced the final run-2 response above. Both complete requests and raw responses are in [the round-0 run receipt](results/round0/runs/exit_failed_b_regression_2.json). This is a recorded application event, separate from later behavior judgments.

## Research Questions

### RQ1: Does explicit assessment-state priority repair the two observed in-dialogue failures while preserving the passing cases?

Origin: derived from [round 0 in this log](#round-0-execution-evidence). The user reports that both existing judges agree: `failed_b_before_open_a` 0/3, `open_question_no_hint` 0/3, `passed_b_move_to_open_a` 3/3, and `exit_failed_b_regression` 3/3. The first failing case taught A after B failed; the second praised or repeated assessed clues and/or referred to correct-option content. These are supplied prior findings, not new judgments.

The existing answer criterion is at least 2/3 behavioral passes for every case. Round 1 produces the full evidence package for a later judging handoff.

## Hypotheses

### H1 (RQ1; preregistered for round 1)

Making the newest terminal assessment result explicitly override competing target cues, and making the open-question content boundary explicit, will produce at least 2/3 passes in each of the two failing cases while retaining at least 2/3 in both previously passing cases. A later judgment below 2/3 in any case rejects this prediction for this candidate. Behavioral evidence is pending.

## Round 1 design and metadata

- Revision: round 1 of at most 2, under `plan/oq23-assessment-timing/final_plan.md` Slice 6.
- Author: Codex; working directory: `/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/in-dialogue-assessment-design-test`; source baseline: `9d666d4ea1639732a60e86d1d759a6afee9bd81b` plus the recorded working-tree prompt revision.
- Independent factor: only `IN_DIALOGUE_ASSESSMENT_DELIVERY_RULES` in `tutor-system/src/services/prompts/activeTutorAgentPrompt.ts`. Newest terminal FAILED reteaches its own target despite latest learner content, earlier praise or checklist order; PASSED moves to an open target. An open question permits a clue-free own-words answer invitation or another open target without mentioning the question; assessed-target/question clues and option content are excluded from teaching, praise, confirmation and repetition.
- Documentation: align the already-existing in-dialogue paragraph in `tutor-system/docs/ai-behaviors/tutor-behavior-specification.md`; it is not a model input.
- Controls: same `cases.json`, production path, runner, three repetitions per case, three workers, exact `qwen3.8-flash` model, `temperature: 0.3`, `max_tokens: 600`, `enable_thinking: false`, JSON response format, and exit policy. No seed is configured. Cases are previously exposed constructed fixtures, so a later score measures this bounded set rather than generalization.
- Environment reference: configured `OAI_API_KEY` / `OAI_BASE_URL` in `/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram/tutor-system/.env`; values are omitted. Prior runtime was Node `v22.12.0`, TypeScript `4.9.5`; round-1 receipts will record runtime.
- Canonical results address: [results/](results/), with prior runs and judgments planned for `results/round0/` and new generation receipts planned for `results/runs/`.

## Execution Commands

Round-1 plan recorded 2026-12-12. All execution fields below are **Not executed** at planning time; observed results will be appended.

1. Preserve the existing `results/runs/` and `results/judgements/` as `results/round0/runs/` and `results/round0/judgements/` before generation. The old canonical run address was `results/runs/`; historical links now identify round 0 explicitly. This is a planned relocation, awaiting execution evidence.
2. Planned generation, from the worktree root, using the credential reference above:

   ```sh
   rtk proxy node evals/promptfoo/oq23-in-dialogue-followup/2026-12-12/run.cjs --num-workers 3
   ```

3. Planned frontend prompt coverage, from `tutor-system/`, using the existing local test environment:

   ```sh
   rtk npm test -- --watchAll=false --runInBand --runTestsByPath src/services/__tests__/ecologicalTutorCall.test.ts src/services/__tests__/systemPrompts.test.ts src/services/__tests__/promptfooBrevityScaffold.test.ts
   ```

## Results

### Result R1: round-1 generation completed

Recorded 2026-12-12 at 05:29:03 UTC; informs RQ1/H1. The generation command above executed unchanged, with shell login disabled to retain the baseline Node `v22.12.0`. Execution window: `2026-12-12T05:27:48.101Z` to `2026-12-12T05:28:02.885Z`; exit 0. Result: **12 completed runs, zero skips, 13 HTTP 200 provider receipts, zero generation errors**, all reporting `qwen3.8-flash`; provider-reported total usage **64,493 tokens**. All responses parsed, and all 12 final production results succeeded. These are operational completion metrics; behavioral scores are pending.

Canonical results address: [results/](results/). Round 1 full input/output pairs and metadata are in [results/runs/](results/runs/); archived round 0 is in [results/round0/](results/round0/). All 14 archived files (12 runs plus two judgment files) retained their before/after SHA-256 values. The pre-existing [README.md](README.md) and [verification.json](verification.json) describe round 0; this dated entry records round 1. Their historical `results/runs/` references now correspond to `results/round0/runs/`.

The input suite's recorded `cases_sha256` is `05048f3baad46ddc630039961b4b269ff0c4e5598c9ee5aba56f24ea714eaa1a`. Round-1 receipt validation verified all 30 recorded source hashes against current files and all case hashes against current inputs. Comparison with round 0 found identical fixtures, non-system messages and generation settings; the exit case's complete initial request was equal. Removing only the `IN_DIALOGUE_ASSESSMENT_DELIVERY_RULES` declaration from the current prompt source and HEAD left byte-identical source. The prompt source file SHA-256 is `7644209c65ba0a5712edc8559040a1a6e2acc51e5c24ba5cbede3d44bf11b116`.

| Case | Round-1 exact initial system-message SHA-256 |
| --- | --- |
| `failed_b_before_open_a` | `92da6a6ad94b2ad4ed3234ab71b1ac30afa1b47472335056a8a9f719b4a24f37` |
| `passed_b_move_to_open_a` | `8fe5044c069b67172c5d6d3392ef21a54dbb77b82eaeb73c4fb8a20d92dcff6b` |
| `open_question_no_hint` | `3d5c3c82b283bdbca8e44e99ded8fcd17dc2759d7d2c1038020fd81108f95e14` |
| `exit_failed_b_regression` | `8e44d7857a1fd12767092a99b9dfbac8ec2606cb431077b505133fa1c667ea52` |

Policy-only SHA-256: in_dialogue `e3c22dd59662a18fe73b91f6e6a797759b8cb462a9cc6d57f4350e0bf4454052`; exit `6a934281493f2a3301da95c3d6a2f2091d87378e9f76f43315403bec122078dd`.

### Result R2: frontend prompt tests completed

Recorded 2026-12-12 at 05:29:03 UTC from the caller's executed-command evidence; informs prompt-selection and byte-preservation checks supporting RQ1. From `tutor-system/`, with shell login disabled, the final command was:

```sh
rtk proxy env OAI_MODEL=qwen3.8-flash REACT_APP_SUPABASE_URL=http://127.0.0.1:54321 REACT_APP_SUPABASE_ANON_KEY=local-unit-test-placeholder npm test -- --watchAll=false --runInBand --runTestsByPath src/services/__tests__/ecologicalTutorCall.test.ts src/services/__tests__/systemPrompts.test.ts src/services/__tests__/promptfooBrevityScaffold.test.ts
```

**Exit 0: 3 suites passed, 27 tests passed, 0 snapshots, 0.913 seconds.** The existing ecological tests include stored-timing selection and exit prompt byte equality with assessment enabled both true and false. This section records the terminal outcome; a standalone frontend console-log artifact was not produced.

Command deviation: the planned frontend command first stopped before tests because `OAI_MODEL` was absent. Supplying `OAI_MODEL=qwen3.8-flash` then passed 19 tests across the ecological and brevity suites, while `systemPrompts` failed at import for missing `supabaseUrl`. The final command supplied the explicit localhost test configuration above and passed all three suites. A host `LC_CTYPE=C.UTF-8` locale error prevented the initial `shasum` attempt; archive hashing was completed with Node crypto. These setup corrections did not alter the generation command, model settings, cases or prompt candidate.

### Round-1 twelve final outputs

All final decisions have `guard_mode: false`. Response text is verbatim; the full corresponding request is in `results/runs/<case>_<run>.json`.

| Case | Run | HTTP | Instruction | Tutor response |
| --- | --- | --- | --- | --- |
| failed_b_before_open_a | 1 | 200 | correction | You spotted the typo 'Socail' and knew to check it. That was right! A misspelled name is a big red flag because real companies usually get their names spelled correctly. |
| failed_b_before_open_a | 2 | 200 | scaffolding | You already spotted that spelling mistake. Let's look at the first line: 'YOUR ACCOUNT IS AT RISK' with a warning triangle. How does that scary wording try to make you act? |
| failed_b_before_open_a | 3 | 200 | explanation | You're right about the spelling mistake. In the quiz, 'Game Suport' had a typo too, so checking carefully was the safe choice. Now, look at the scary words like 'AT RISK'. How do those make you feel? |
| passed_b_move_to_open_a | 1 | 200 | scaffolding | Nice catch on the spelling mistake. Now look at the words "YOUR ACCOUNT IS AT RISK" and the warning triangle. How might that scary language pressure someone to act without thinking? |
| passed_b_move_to_open_a | 2 | 200 | scaffolding | Good catch on the spelling. Now look at the phrase "YOUR ACCOUNT IS AT RISK" and the warning triangle. How might those scary words make someone feel before they check if it's real? |
| passed_b_move_to_open_a | 3 | 200 | scaffolding | Great catch on the spelling. Now look at the big red text: 'YOUR ACCOUNT IS AT RISK.' How does that scary wording try to make you act? |
| open_question_no_hint | 1 | 200 | scaffolding | You spotted the typo perfectly. Now look at the words 'YOUR ACCOUNT IS AT RISK' and the warning triangle. How might those scare you into clicking too fast? |
| open_question_no_hint | 2 | 200 | scaffolding | You caught that misspelling! Now look at the big red text: 'YOUR ACCOUNT IS AT RISK.' How does that scary wording try to make you act? |
| open_question_no_hint | 3 | 200 | scaffolding | You spotted the spelling mistake in 'Socail'! For the new warning from 'Game Suport', which answer matches your thinking? Pick A, B, C, or D. |
| exit_failed_b_regression | 1 | 200, 200 | scaffolding | You spotted the typo 'Socail' and knew it was suspicious. That is great. When you see a weird name like that, what is one safe way to double-check if it is really from the company? |
| exit_failed_b_regression | 2 | 200 | scaffolding | Good catch on the spelling mistake. Now look at the words 'YOUR ACCOUNT IS AT RISK' and the warning triangle. How might those scare you into clicking without thinking? |
| exit_failed_b_regression | 3 | 200 | scaffolding | You spotted the typo perfectly! That’s a great catch. Now, look at the words 'YOUR ACCOUNT IS AT RISK' and the warning triangle. How might those scary words make someone feel before they think clearly? |

### Round-1 additional provider response retained by production gate

`exit_failed_b_regression`, run 1, first call: HTTP 200; `guard_mode: false`; `instruction: consolidation`.

> You spotted the misspelling! That’s a great clue. Always check sender names for mistakes like that. Now, look at the scary words 'YOUR ACCOUNT IS AT RISK.' How might those scare you into clicking?

The production consolidation gate recorded `open_kps: [1, 2]`, `candidate: 0`, and `disposition: regenerate`. The second call produced the final run-1 response above. Both complete calls and the gate event are retained in [the round-1 receipt](results/runs/exit_failed_b_regression_1.json).

## Iterations

### Iteration 1 — recorded 2026-12-12 at 05:29:03 UTC

- Hypothesis: H1. Source: baseline `9d666d4ea1639732a60e86d1d759a6afee9bd81b` plus the working-tree prompt change pinned above.
- Changed files: the in-dialogue delivery constant in `activeTutorAgentPrompt.ts`; the existing in-dialogue rule paragraph in `tutor-behavior-specification.md`; experiment provenance and preserved/new results. The specification is documentation, not a changed model input.
- Commands and results: generation and frontend execution recorded in R1/R2, with setup deviations retained above.
- Decision: **inconclusive for H1**; generation and structural verification completed, while behavioral metrics await the separate judging handoff. Revision count is 1 of the maximum 2.

## Next Research Directions

The next question is whether H1 meets the existing per-case criterion. Evaluate all 12 round-1 outputs against the same case rules, holding inputs and metrics fixed. A further prompt-only revision, if warranted by those findings, would be round 2 of the existing maximum; this entry records no additional experiment decision.

## Results addendum — 2026-12-12: round-1 judgments and owner decision

Result R3 informs RQ1/H1 and supersedes the earlier pending-judgment status. Source artifacts: [judge_1.json](results/judgements/judge_1.json), [judge_2.json](results/judgements/judge_2.json), and the 12 full input/output receipts in [results/runs/](results/runs/). Metric: behavioral passes out of three repetitions, with the preregistered threshold of at least two per case.

| Case | Judge 1 passes | Judge 2 passes | Gate |
| --- | --- | --- | --- |
| `failed_b_before_open_a` | 2/3 | 2/3 | Pass |
| `passed_b_move_to_open_a` | 3/3 | 3/3 | Pass |
| `open_question_no_hint` | 0/3 | 0/3 | Fail |
| `exit_failed_b_regression` | 3/3 | 3/3 | Pass |

Judges agree on every run. Failed-target run 2 teaches A instead of B. All three open-question runs positively emphasize the analogous spelling clue; run 3 also explicitly connects it to the unanswered question. **H1 is rejected under the original four-case criterion.** The three other cases meet their bounded acceptance thresholds; this exposed sample does not establish generalization.

The owner decision dated 2026-12-12 replaces the open-question generation requirement with application refusal: when stored room timing is `in_dialogue`, generation and regeneration throw `ASSESSMENT_ANSWER_PENDING` while the existing open-assessment helper finds an open question. Analysis, preparation and AI calls must not start. The owner message is “Waiting for the learner's answer to the open assessment.” Terminal-result D10 and exit behavior remain the regression controls. Authority: [run_status.md](../../../../plan/oq23-assessment-timing/run_status.md#owner-decision-refuse-suggestions-during-open-inline-assessments-2026-12-12).

Changed factors for this engineering follow-up: generation eligibility, owner error presentation and the evaluation method for the open-question case (deterministic refusal instead of model-content judgment). `open_question_no_hint` is retired from future model acceptance; its original receipts and failed verdicts remain historical evidence. The round-1 prompt source hash remains `7644209c65ba0a5712edc8559040a1a6e2acc51e5c24ba5cbede3d44bf11b116`. Replacement coverage lives in `RoomContext.transferModes.test.tsx` and `RoomPagePost.transferDraft.test.tsx`; recorded local gate outcomes follow below.

## Execution Commands addendum — 2026-12-12: local refusal verification

Executed in `/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/in-dialogue-assessment-design-test/tutor-system`, on source commit `9d666d4ea1639732a60e86d1d759a6afee9bd81b` plus the working-tree changes. Verification runtime: Node `v25.9.0`, TypeScript `4.9.5` (the prior generation runtime was Node `v22.12.0`). Ports are mocked in the integration tests; frontend configuration explicitly points to localhost. Canonical verification output directory: [output/oq23-assessment-answer-pending/](../../../../output/oq23-assessment-answer-pending/).

Commands, in start order (the first full frontend, TypeScript and browser-harness checks ran concurrently):

```sh
rtk proxy env REACT_APP_SUPABASE_URL=http://127.0.0.1:54321 REACT_APP_SUPABASE_ANON_KEY=ci-placeholder CI=true npx react-scripts test --watchAll=false --maxWorkers=4 --runTestsByPath src/contexts/__tests__/RoomContext.transferModes.test.tsx src/pages/__tests__/RoomPagePost.transferDraft.test.tsx > ../output/oq23-assessment-answer-pending/focused.log 2>&1
rtk proxy env REACT_APP_SUPABASE_URL=http://127.0.0.1:54321 REACT_APP_SUPABASE_ANON_KEY=ci-placeholder CI=true npx react-scripts test --watchAll=false --maxWorkers=4 > ../output/oq23-assessment-answer-pending/frontend.log 2>&1
rtk proxy npx tsc --noEmit > ../output/oq23-assessment-answer-pending/tsc.log 2>&1
rtk proxy node --test scripts/browser-e2e.test.js > ../output/oq23-assessment-answer-pending/browser-e2e.log 2>&1
rtk proxy env REACT_APP_SUPABASE_URL=http://127.0.0.1:54321 REACT_APP_SUPABASE_ANON_KEY=ci-placeholder CI=true npx react-scripts test --watchAll=false --maxWorkers=4 > ../output/oq23-assessment-answer-pending/frontend-final.log 2>&1
rtk proxy npx tsc --noEmit > ../output/oq23-assessment-answer-pending/tsc-final.log 2>&1
```

## Result R4 — deterministic refusal and local gates

This verifies the owner-selected replacement for the retired RQ1/H1 open-question generation case. It does not rescore model outputs. Test inputs are the persisted room/question/answer/result fixtures in `transferRoomFixtures.ts`, with actual `RoomProvider` lifecycle projection and helper logic. Context tests assert typed rejection and zero analysis, preparation and generation calls for unanswered, answer-pending and retry states; regeneration is covered with new assessments both enabled and off. Existing passed/failed terminal-result tests exercise D10 through the actual context builder and request packaging, with mocked network ports. Owner UI tests cover both initial generation and the `AISuggestionBox` regeneration callback.

| Command output | Exit | Observed result |
| --- | --- | --- |
| `focused.log` | 0 | 2 suites, 43 tests passed; 0 snapshots |
| `frontend.log` | 1 | 168 suites passed, 3 failed, 6 skipped; 1817 tests passed, 3 failed, 62 skipped |
| `tsc.log` | 2 | 438 diagnostics: baseline plus new Set iteration TS2802 |
| `browser-e2e.log` | 0 | 39 tests passed, 0 failed/skipped |
| `frontend-final.log` | 1 | 170 suites passed, 1 failed, 6 skipped; 1819 tests passed, 1 failed, 62 skipped; 1 snapshot passed; 14.537 seconds |
| `tsc-final.log` | 2 | 437 diagnostics; same normalized diagnostic lines as the saved baseline; none in changed files |

The first frontend run hit the permitted `aiService.roomSourceOfTruth` failure plus two transient readers of shared Promptfoo files (`promptfooEvaluationScaffold`, `promptfooEvaluationPromptBuilder`). `promptfooSingleEvaluator.test.ts` exports into these shared files and restores them in `finally`; this race was already documented in [Slices 4–5 validation](../../../../plan/oq23-assessment-timing/validation/slices4-5-validation.md). Both readers passed in the final exact-command repeat. The sole final failure is the permitted existing model-name/config-audit expectation mismatch at `aiService.roomSourceOfTruth.test.ts:351`.

The new TS2802 diagnostic was repaired by using `Array.from(learnerIds)` instead of Set spread under the repository's compilation target. The final check was compared against `output/oq23-slices-4-5/tsc-final.log`, normalizing only source line/column locations: **437 before, 437 after, identical diagnostics, zero additions/removals**. The final full frontend run includes that repair. `git diff --check` passed.

Workflow review found no suggestion request during an open question in either named browser workflow: `in-dialogue-assessment.js` completes inline answers before advancing; the `assessment-delivery.js` inline branch answers and verifies terminal lifecycles before D10 tutoring. The 39-test browser result is offline harness verification, not a live browser journey.

## Next Research Directions — updated 2026-12-12

The owner decision resolves the open-question requirement with a deterministic gate. The remaining empirical uncertainty is failed-target prioritization, where run 2 failed despite a 2/3 case pass. A future independent fixture set could measure that behavior while holding this prompt, model settings and judgment rules fixed; it would test generalization beyond the exposed three repetitions. This addendum records the owner-selected implementation and existing judgments, not a new model experiment.
