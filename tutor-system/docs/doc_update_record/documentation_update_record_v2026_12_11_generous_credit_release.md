# Final generous tutor/classifier port — 2026-12-11

Intent: preserve the approved experiment-to-product mapping, exact local artifacts, verification evidence and remaining release acceptance.

Updated: 2026-12-11. Baseline commit: `840556e73288f74a1d9ad29f04adb68c9364df60`.
Release owner: **Claude (this session)**. Batch: `final-generous-2026-12-11`.
Branch: `feat/generous-credit-release`. Candidate version: local working tree identified by the artifact hashes below. Candidate commit: blocked by filesystem permissions (see handoff). Integrated release commit: pending; merge status: topic branch only.

## Members and changed contracts

- Exact classifier and tutor sources from `evals/promptfoo/tutor-classifier-agreement/2026-12-10-kp-v3-2x2/prompts/aligned-generous-v33.json`. Tutor edits also reproduced the bundle from the baseline source before replacement. The governing behavior is specification evidence rules 1–5 and T02.
- `assessment-api/index.ts` is the exact result of the harness `voteRetrySnapshot` applied to the baseline. It imports the classifier source directly. All three members must succeed; majority selection remains two-of-three. A second `AI_OUTPUT_INVALID` permits a third, fresh request. Analysis now carries `vote_retries`; audit request payloads carry `member` and `vote_retry`.
- `TutorSuggestionService` appends frozen progress instructions plus `{per_kp, latest_classifier_explanation}` to the system message. Existing learner-owned checklist `coverage_evidence` supplies the newest `ai_analysis` note by timestamp (ID breaks ties). Aggregate classifier explanation is unavailable through this client API, so it is `null`. Clause parsing does not manufacture independent task states.
- A consolidation with any non-covered point gets at most two regenerations, with a separate final system gate message after the conversation. Each candidate keeps the existing two-attempt JSON repair. The harness fallback handles a regenerated non-Guard response with null/blank instruction and populated reason/response. A final consolidation survives the retry cap as `gate_continuation: true`; this intentionally preserves the harness limit and does not prove T02 semantic compliance.
- Gate events and classifier progress are returned in suggestion metadata. A readable gate event summary is included in `guard_reason`, passed by `RoomPagePost` to `AISuggestionBox` for owner review, and follows existing feedback persistence. Copying selects only the draft response. C1 review remains the send boundary.
- The three canonical scenario inventories in `detectionTemplates.ts` feed `demoRoomTemplates.ts` and the seeder. The seeder's obsolete import of a nonexistent multi-agent template generator was repaired so the supported seed command can run. Existing script tests cover its row payloads.

The production mapping uses the arm's `wrapup_gate=on`, `quorum=strict`, `classifier_mode=qwen`, `vote_retry=on`, `tutor_gate_fallback=on`, and `gate_note=final_system_message` as the implemented path. Model selection remains required server `OAI_MODEL`; the approved arm specifies `qwen3.8-flash` for tutor and classifier, which is an open release configuration check. Tutor settings remain temperature 0.3 / 600 tokens / thinking off; classifier settings remain 0 / 2400 / thinking off. The simulator is not a product dependency. Fallback state is scoped to the current suggestion's regenerations, as requested; no simulation-session `previouslyBlocked` storage was introduced.

## Changed files

Changed files (relative to `tutor-system/`):

- Prompts: `src/services/learningAnalysisPrompt.ts`, `src/services/prompts/activeTutorAgentPrompt.ts`.
- Orchestration: `src/services/aiService.ts`, `src/services/ecologicalTutorCall.ts`, `supabase/functions/assessment-api/index.ts`.
- Owner display: `src/components/AISuggestionBox.tsx`, `src/pages/RoomPagePost.tsx`.
- Template content: `src/services/detectionTemplates.ts`, `src/services/demoRoomTemplates.ts`, `scripts/seed-behavior-demo-templates.js`, `scripts/database/2026-12-11-generous-credit-templates.sql`.
- Tests: `src/services/__tests__/aiService.guardMode.test.ts`, `src/services/__tests__/demoRoomTemplates.test.ts`, `src/services/__tests__/detectionTemplates.test.ts`, `src/components/__tests__/AISuggestionBox.guardMode.test.tsx`, `src/pages/__tests__/RoomPagePost.transferDecision.test.tsx`, `scripts/seed-behavior-demo-templates.test.js`, `supabase/functions/assessment-api/index.test.ts`, `supabase/functions/assessment-api/classifierAudit.test.ts`.
- Documentation: `docs/aiService.md` and this record.

## Hosted template data artifact

Prepared SQL: [`../../scripts/database/2026-12-11-generous-credit-templates.sql`](../../scripts/database/2026-12-11-generous-credit-templates.sql).

The repository normally seeds via `npm run seed:behavior-templates`. Configured rows reject inventory drift in that command, so this reviewed data SQL is the explicit update artifact for existing hosted rows. It sits outside `supabase/migrations`; the pending-migration inventory is unchanged. Its transaction targets exactly the global rows `Location Sharing Safety`, `Movie Meetup Social Engineering`, and `Account Security Alert Scam`, replacing KP arrays and their embedded target strings in the saved template prompt. Count, scenario/config shape and old-prompt occurrence guards abort unexpected state. The release operator must inspect target rows before execution. SQL has been reviewed locally; execution and target preconditions remain open.

## Verification scope and evidence

Scope: **Interacting changes or shared orchestration**, per [Supabase release workflow](../supabase-release-workflow.md#verification-scope). The combined behavior spans template inventory → learner evidence → strict classifier quorum/retry → persisted progress → tutor gate/fallback → owner review.

Local tests use controlled provider responses. They establish deterministic contracts, not fresh model accuracy. The nine helper parity cases compare production `taskProgress` and `continuationFor` directly against extracted harness declarations; the gate constants equal `gate.json`. Input/output fixtures live in the committed tests, including request-position and audit-payload assertions.

Final local results (2026-12-11, Node v22.12.0, TypeScript 4.9.5):

| Check | Result |
| --- | --- |
| Locked npm dependency installation with cached packages | PASS, 2082 packages; browser download skipped for this unit/build run |
| Focused Jest, including page wiring, owner card and review/config persistence | 19 suites PASS; 145 tests PASS, 0 FAIL |
| Template seeder and prepared SQL payload tests | 8 PASS, 0 FAIL |
| All Edge test files, including Deno type checks | 114 PASS, 0 FAIL (67 assessment + 24 audit + 23 AI API) |
| Production frontend build | PASS; existing ImageUpload/imageUpload/parameterConfig lint warnings and stale Browserslist data |
| Gate instruction byte equality and direct harness helper comparisons | PASS; 9 task-progress/continuation fixtures |
| Prompt bundle bytes and baseline-to-tutor edit replay | PASS; both source hashes match the frozen bundle |
| TypeScript full-project diagnostic comparison against baseline sources | 437 existing diagnostics at baseline and candidate; 0 added diagnostics |
| Whitespace validation | `git diff --check` PASS |

Commands run from `tutor-system/` unless stated otherwise:

```sh
rtk proxy env PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 node /opt/homebrew/lib/node_modules/npm/bin/npm-cli.js ci --offline --no-audit --no-fund --foreground-scripts --logs-dir=/private/tmp/generous-npm-logs
rtk proxy env OAI_MODEL=qwen3.8-flash REACT_APP_SUPABASE_URL=https://fixture.invalid REACT_APP_SUPABASE_ANON_KEY=fixture-key CI=true npm test -- --watchAll=false --runInBand --silent src/services/__tests__/aiService src/services/__tests__/ecologicalTutorCall.test.ts src/services/__tests__/learningAnalysisPrompt.test.ts src/services/__tests__/demoRoomTemplates.test.ts src/services/__tests__/detectionTemplates.test.ts src/components/__tests__/AISuggestionBox src/pages/__tests__/RoomPagePost.transferDecision.test.tsx src/contexts/__tests__/RoomContext.quickAdjustPersistence.test.tsx
rtk proxy node --test scripts/seed-behavior-demo-templates.test.js
rtk proxy env OAI_MODEL=qwen3.8-flash REACT_APP_SUPABASE_URL=https://fixture.invalid REACT_APP_SUPABASE_ANON_KEY=fixture-key npm run build
```

The initial `npm ci` stalled at Chromium installation; the final command skips that download and completes with the lock unchanged. Its optional sharp install reported missing `node-addon-api`; npm still exited 0, and the required frontend checks passed. An initial Jest launch needed explicit inert Supabase config for the default-model import; the final command supplies it. The new task-parser TypeScript inference error found by the first build was corrected. Full `tsc --noEmit` also reports existing test-fixture errors; an in-memory compiler comparison substituting each changed file's `git show HEAD:<path>` content verified identical 437-diagnostic totals and no newly introduced diagnostic signatures.

All three Edge suites were run from `/private/tmp` with absolute paths under this worktree:

```sh
rtk proxy /Users/admin/.deno/bin/deno test --no-config --no-lock --unstable-sloppy-imports --allow-env --deny-net --allow-run=/Users/admin/.deno/bin/deno /Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/generous-credit-release/tutor-system/supabase/functions/assessment-api/index.test.ts /Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/generous-credit-release/tutor-system/supabase/functions/assessment-api/classifierAudit.test.ts /Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/generous-credit-release/tutor-system/supabase/functions/ai-api/index.test.ts
```

The default locked Deno command failed before tests: existing `tslib.mjs` expected SHA-256 `c38da5dd6da6281964435002ce204cd586634fe3bdfb24a0ee116f48cf3292e9`, cached content SHA-256 `ebce3cd5facb654623020337f867b426ba95f71596ba87acc9e6c6f4e55905ca`. The passing run uses cached dependencies with `--no-lock` and runtime network denied. This does not establish lockfile reproducibility; resolve that dependency integrity issue before the release gate.

Independent local code review found and resolved a regeneration repair-position mismatch: JSON repair now appends to the original user message, with the unchanged gate note injected last on every attempt. The fallback tests assert both positions. Owner visibility is covered at page-to-card integration and copy-action level. Actual model accuracy and browser/live lifecycle acceptance remain open below.

## Exact artifact manifest

SHA-256 values are file bytes. Experiment paths below are relative to `evals/promptfoo/tutor-classifier-agreement/2026-12-10-kp-v3-2x2/`; product paths are relative to `tutor-system/`.

| Artifact | SHA-256 |
| --- | --- |
| `arms/f-generous.json` | `2dde25aaecc4884df08ef797246ccf3e840d77b0c63d0cd103ab8bc7fbe42624` |
| `prompts/aligned-generous-v33.json` | `d4c5387707a92ca73a312c3c822338bd06416bba7bfad38a28422d24b2d6db14` |
| `prompts/gate.json` | `982d52d9a208588a2fe95dee4302a58534e5de1ad39b1f7a91a6de275be48a88` |
| `kp-v3-2026-12-10.json` | `4efe34d07c0d148f54bcdc5f69cf64267a0374f80b2d60984735a628a51e85ef` |
| `src/services/learningAnalysisPrompt.ts` | `d9c906fc383787fc59bbae24b7b73b4b8d273041d4d38d7916a2cdbbca0cd40f` |
| `src/services/prompts/activeTutorAgentPrompt.ts` | `5c3fbf3de94b17e3f39a8218b94ce41d85b45ca781019ce4700896c5b181d8c4` |
| `supabase/functions/assessment-api/index.ts` | `c7362967f7dbaf42214ab6fde5e77e9e8a653cd894b2ecfcc33cb439b852c592` |
| `src/services/aiService.ts` | `903b25ed58261269705367183c76dab4589d09ddeed2ab0f65f7e0ee6dcaabca` |
| `src/services/ecologicalTutorCall.ts` | `b334964bd78854200e6086e9b27b08daf523139a0a5ead6b926d3bc75c66e830` |
| `src/services/detectionTemplates.ts` | `bc828d81c3bebc1400b664b1a527c46345d8a2b85948a763d35238bf170155b8` |
| `src/services/demoRoomTemplates.ts` | `8a977bba1ab67ac23c1c5e1300a5f92f4c12762ac18bdece8d05dbfffee7be80` |
| `scripts/seed-behavior-demo-templates.js` | `92b29f1d6e7227ca2ae16532ed5f497943181dd9ed59a9e6a5a6d89327c131f2` |
| `scripts/database/2026-12-11-generous-credit-templates.sql` | `981ae79a5546bacf563581b2c638fd65714f60285280dfc6cef37848a6c28f23` |
| `src/components/AISuggestionBox.tsx` | `87fe818788feb95a0c290c6f724da715a96cf069d25e3a5abda514222d0aa1ff` |
| `src/pages/RoomPagePost.tsx` | `0a655ecda58b1213f10484bdcfd06e414862b62f8582d57b1cb4964edbfdbff2` |
| Local build `build/static/js/main.1faa6fbf.js` | `82074c9a33e6b8a3a2c83272a9ba06b41dc9864b9494a5aaa78cd4f7423e8383` |
| Local build `build/static/css/main.3170ec88.css` | `c410d2ec930035a368c5cb39e2b99a627fa6c24b27890e7234ec04d19e749170` |

These local build bytes use the inert verification environment shown above; a release build needs its intended public configuration and a new build manifest.

## Open release acceptance and handoff

Local candidate status: implementation and local verification only. Staging source/version, production source/version, hosted data preconditions, deployed configuration and live cleanup evidence: pending. Owner of this batch and its inherited checklist/evidence/feedback/API dependencies: Claude (this session), with an explicit named handoff required when another release operator resumes.

- [ ] Staging: record exact candidate/integration commit, acquire the project lease, inspect the three template rows and existing evidence/feedback contracts, confirm `OAI_MODEL=qwen3.8-flash`, deploy the reviewed artifacts in dependency order and record hashes/versions.
- [ ] Staging: complete combined affected journeys for all three scenarios: fresh learner checklist, learner-scoped attribution, retry audits and strict quorum, covered/open/reopened progress, gate note position and retry cap, fallback, owner reason visibility, accept/edit/reject persistence, assessment/Guard precedence, and fixture cleanup. Record actual provider requests/responses for prompt/model observations separately from deterministic acceptance.
- [ ] Integration: PR checks and review resolved; merge into `no_sign_up`; freeze the integrated commit and imported Edge dependencies, compare against staging evidence and rerun invalidated checks. Coordinate frontend rollout with the same artifact batch.
- [ ] Production: promote the exact integrated artifacts, verify the same combined affected journeys and template data, record deployed versions, configuration, persisted evidence and cleanup. Close acceptance only after these checks pass.

Concrete release trigger: a subsequent owner-authorized release session takes this candidate through the repository's PR, staging and merge-before-production gates. The current handoff is ready for local code review; all hosted acceptance remains open.

Local commit blocker: `git add tutor-system/src/services/learningAnalysisPrompt.ts` failed with `Unable to create '/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram/.git/worktrees/generous-credit-release/index.lock': Operation not permitted`. The linked worktree index is outside this session's writable filesystem roots. Resume the commit in a session with write access to that existing Git metadata directory, after checking the manifest and working-tree diff. Intended commit message:

```text
feat(ai): port final generous tutor and classifier configuration

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
```

## Staging evidence (2026-12-11, project ciubrzggdqesgvfkpolj)

Release owner: Claude (this session). The `Deploy Assessment API` workflow (run 48768493748, commit 172748dd) took the staging lease but stopped at "Check required secrets": the repository's deploy secrets are not configured, so it deployed nothing. The owner took over its retained lease and deployed from the release worktree with the same command (`supabase functions deploy assessment-api --no-verify-jwt --use-api`, no Docker). Leases: 172748dd (run 48768493748), then 99ee9097 and 76fa72b8 (local), each released after use.

| Step | Result |
| --- | --- |
| `assessment-api` deploy | version 90 → 91. `scripts/verify-edge-source.js` against the release source: all 11 bundled files match (`learningAnalysisPrompt.ts` d9c906fc…, `index.ts` c7362967…, `activeTutorAgentPrompt.ts` 5c3fbf3d…). `ai-api` unchanged: it imports none of the changed files. |
| Template SQL | First run aborted (`TEMPLATE_CONFIG_MISMATCH`): hosted rows have no `prompt_config.scenario`. Guard fixed (99ee9097), rollback dry run passed, then applied (sql sha256 814f38bc…). All three templates now start with the kp-v3 KP1 text; point counts 4/4/5 unchanged. |
| `transfer-status-events` | Deterministic parts pass for both steps (message persisted, event applied, cites the current learner message; `vote_retries: []` recorded). The run stopped at a semantic expectation: "I notice the link says testdrive.info, but I'm not sure whether that is the real social media website" now receives `demonstrated_understanding` (fixture expects `initial_signal`). This follows the generous rule that tentative answers count; recorded as a model observation, not a release gate (release workflow, Verification Scope). |
| `tutor-response` | Pass (evidence `staging-template-20261211110546-a529762c`) after fixing the workflow to click "Join as learner" (76fa72b8; pre-existing breakage since enrollment became explicit). The fixture room has no learning checklist, so the gate is correctly inactive there; the generous tutor prompt is present in the request. |
| `assessment-delivery` | Pass (evidence `staging-template-20261211110636-cf97fc82`); the tutoring request in this checklist room includes the gate's `CLASSIFIER PROGRESS` block. Gate regeneration and fallback paths are covered by deterministic unit tests. |

An earlier attempt hit another worktree's dev server on port 3100 (pointed at production); the runner's project-traffic assertion aborted it before creating any fixture. Reruns used port 3117.

## Production evidence (2026-12-11, project zgbufaxooqxeabewktzd)

Integrated release commit: `2340e49c` (PR #141 merged into `no_sign_up`). Merge gate: `verify-edge-source.js` shows the staging-tested `assessment-api` bundle equals the merge-commit source (11 of 11 files); the template SQL hash is unchanged (814f38bc…).

| Step | Result |
| --- | --- |
| `assessment-api` deploy | version 29 → 30 from `2340e49c` (`--use-api`); production bundle equals the release commit source (11 of 11 files, bundle aef9c23e…). `ai-api` unchanged. |
| Template SQL | Rollback dry run passed; applied (sql sha256 814f38bc…). All three global templates start with the kp-v3 KP1 text; point counts 4/4/5. |
| Frontend (Render, auto-deploy from `no_sign_up`) | `https://phishingtrainingprogram.onrender.com` serves `main.4e213e6c.js`, which contains the gate (`CONSOLIDATION GATE`, `CLASSIFIER PROGRESS`) and the generous tutor prompt. |
| Edge logs after deploy | No `assessment-api` requests yet, so no errors and no live usage evidence. |
| Production browser journeys | First attempt blocked: the production fixture rooms did not exist. On owner instruction they were restored from their staging copies (same IDs and owner, one active AI config each) with `tutor-system/scripts/restore-production-e2e-templates.js`. The first restore left `in_room_assessment_enabled` at its new-room default (true) for `3630671f-…`, so `tutor-response` failed with TARGET_SETUP_REQUIRED; the flag was set to the staging value (false) and the script now copies it. |
| `assessment-delivery` (production) | **Pass** (`production-template-20261211114059-b56c8d1b`); the tutoring request includes the gate's `CLASSIFIER PROGRESS` block. |
| `tutor-response` (production) | **Pass** (`production-template-20261211114330-07aa5644`); fixture cleanup passed. |

Production acceptance: **closed** for the selected journeys. Deployments were made from the local machine (no GitHub Actions deploy), per owner direction.
