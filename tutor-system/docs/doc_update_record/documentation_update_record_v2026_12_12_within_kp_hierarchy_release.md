# Within-KP hierarchy v3.4.2 & 6-scenario KP v3 release — 2026-12-12

Intent: preserve the validated v3.4.2 within-KP shallow-to-deep entailment prompt bundle, updated 6-scenario KP v3 template inventory, local verification and code-smell evidence, exact artifact hashes, and staging-to-production release acceptance.

Updated: 2026-12-12. Baseline commit: `6ca12553` (`origin/no_sign_up`). Spec/eval commits: `b392e93a`, `f8c72fa2`.
Release owner: **Antigravity (this session)**. Batch: `within-kp-hierarchy-v342-2026-12-12`.
Branch: `feat/within-kp-hierarchy-v342` (worktree `PhishingTrainingProgram-worktrees/within-kp-hierarchy-v342`).
Integrated release commit: `9154fcc9717c59ba49b9126b45dbbd4c6f586a89` (PR #152 merged into `no_sign_up`). Production acceptance: **closed**.

## Members and changed contracts

- **Within-KP shallow-to-deep entailment (v3.4.2):**
  - Exact classifier source (`tutor-system/src/services/learningAnalysisPrompt.ts`) and tutor source (`tutor-system/src/services/prompts/activeTutorAgentPrompt.ts`) ported byte-for-byte from `evals/promptfoo/tutor-classifier-agreement/2026-12-12-within-kp-hierarchy/prompts/v34-within-kp-hierarchy.json`.
  - Governs evidence within a single knowledge point along `Observation -> Understanding -> Behavior`: deeper evidence entails shallower prerequisites inside that same KP, while upward entailment (`Observation -> Understanding/Behavior`) and cross-KP substitution remain prohibited.
  - Vague/generic verdicts (`"it looks fake"`, `"weird link"`, `"seems sketchy"`) without naming the concrete red flag or specific risk mechanism do not qualify as `demonstrated_understanding` (treated as `initial_signal` or no-evidence) and prompt the tutor to probe for the concrete cue.
  - Single-layer observation-only KPs remain complete once that observation is demonstrated.
  - Governing specifications updated in `tutor-system/docs/ai-behaviors/tutor-behavior-specification.md` and `tutor-system/docs/ai-behaviors/tutor-behavior-evaluation-plan.md`; `_bmad-output/initiative-platform-baseline/constitution-content/knowledge-point-constitution.md` scoped strictly to KP content (scoring/evidence rules migrated to the behavior specification).
- **6-scenario KP v3 inventory (all scenarios <= 10 tasks):**
  - `tutor-system/src/services/detectionTemplates.ts` updated so all six teaching scenarios use `kp-v3-2026-12-10` with cleaned entangled tasks:
    - `Account Security Alert`: 5 KPs, 8 tasks (`cleaned-8t`, down from 13 entangled tasks).
    - `Nintendo Switch Deal ($19.99)`: 5 KPs, 9 tasks (`cleaned-9t`, updated from legacy KPs).
    - `iTunes Gift Card Survey ($500)`: 5 KPs, 10 tasks (`kp-v3-2026-12-10`, updated from legacy KPs).
    - `Contact Information Exposure`: 5 KPs, 8 tasks (`kp-v3-2026-12-10`, updated from legacy KPs).
    - `Location Sharing Risks` (4 KPs, 10 tasks) and `Movie Meetup Social Engineering` (4 KPs, 10 tasks) already matched `kp-v3-2026-12-10`.
  - `tutor-system/src/services/demoRoomTemplates.ts` and `tutor-system/scripts/seed-behavior-demo-templates.js` inherit the updated inventories via `detectionTemplates.ts`.
- **Hosted template data SQL:**
  - `tutor-system/scripts/database/2026-12-12-within-kp-hierarchy-templates.sql` updates the 4 changed global `room_templates` rows (`Account Security Alert Scam`, `Nintendo Switch Deal Scam`, `iTunes Gift Card Survey Scam`, `Phone Number Phishing Training`) inside a single transaction with row-count, `prompt_config` shape, and single-occurrence old-prompt guards. Hosted `test_only` demo/comparison rows are intentionally out of scope of this 4-row teaching template SQL. No schema/DDL migration is required; `tutor-system/supabase/migrations/` is unchanged.
- **Edge Function impact:**
  - `assessment-api` bundles 17 files including `learningAnalysisPrompt.ts`, `activeTutorAgentPrompt.ts`, and `detectionTemplates.ts` (verified with `deploy-assessment-api.js --dry-run ciubrzggdqesgvfkpolj`) and must be deployed to staging and production.
  - `ai-api` imports none of the changed files and remains unchanged.
  - Server runtime settings remain unchanged: `OAI_MODEL` required in Edge secrets, tutor `temperature=0.3 / max_tokens=600 / enable_thinking=false`, classifier `temperature=0 / max_tokens=2400 / enable_thinking=false / 3-member strict quorum`.

## Offline evaluation evidence (v3.4.2)

Recorded in `evals/promptfoo/tutor-classifier-agreement/2026-12-12-within-kp-hierarchy/results-6scenarios-v342.json`:

- **Targeted classifier suite (26 cases, 3-vote Edge handler):** `hierarchy-v34.2` **26/26 (100.0%)** vs `baseline-v33` 15/26 (57.7%), passing all 6 categories (`understanding_entails_obs` 5/5, `behavior_entails_shallower` 5/5, `upward_non_entailment` 5/5, `cross_kp_bare_contradiction` 4/4, `vague_verdict_not_understanding` 6/6, `observation_only_kp` 1/1).
- **6-scenario closed-loop simulation (120 sessions = 2 arms x 6 scenarios x 5 personas x 2 reps):**
  - Overall blind-gold v3.4 (`hierarchy-v34.2` vs `baseline-v33`, 60 sessions/arm): accuracy **91.9%** vs **78.6%**, false-covered **3.12%** (55/1764) vs **4.50%** (93/2068), missed-covered **1.81%** (32/1764) vs **11.51%** (238/2068), gate blocks **27** vs **86**, gold-complete wrap-ups **47/60** (59 consolidated, 1 error) vs **39/60** (57 consolidated, 1 truncated, 2 errors), mean turns **6.42** vs **7.60**.
  - Phishing (30 sessions/arm): accuracy **93.4%** vs 78.3%, false-covered **1.67%** (16/960) vs 5.38% (56/1040), missed-covered **2.50%** (24/960) vs 11.83% (123/1040), gate blocks **15** vs 57, gold-complete wrap-ups **26/30** (30 consolidated, 0 errors) vs 16/30 (27 consolidated, 1 truncated, 2 errors), mean turns **6.40** vs 7.33.
  - Privacy (30 sessions/arm): accuracy **90.1%** vs 78.9%, false-covered **4.85%** (39/804, of which 27 are `Contact Information Exposure` KP1 where blind-labeler `C1o` crediting was stricter on "his phone number" vs explicit digits) vs 3.60% (37/1028), missed-covered **1.00%** (8/804) vs 11.19% (115/1028), gate blocks **12** vs 29, gold-complete wrap-ups **21/30** (29 consolidated, 1 error: `Classifier failed: AI_OUTPUT_INVALID`) vs 23/30 (30 consolidated, 0 errors), mean turns **6.43** vs 7.87.

## Local verification and code-smell evidence

Scope: **Interacting changes or shared orchestration**, per [Supabase release workflow](../supabase-release-workflow.md#verification-scope).

| Check | Result |
| --- | --- |
| Template seeder & SQL parity unit tests (`node --test tutor-system/scripts/seed-behavior-demo-templates.test.js`) | PASS (11/11) |
| Eval scoring unit tests (`node --test evals/promptfoo/tutor-classifier-agreement/2026-12-12-within-kp-hierarchy/scoring.test.cjs`) | PASS (7/7) |
| Focused Jest suites (10 suites: `detectionTemplates`, `demoRoomTemplates`, `learningAnalysisPrompt` SHA-256 parity, `ecologicalTutorCall` SHA-256 parity, `aiService.guardMode`, `systemPrompts`, `parameterEffectiveness`, `promptfooBrevityScaffold`, `transferTutorRequestV3`, `tutor_behavior_contract`) | PASS (10 suites, 110 passed, 6 skipped, 0 failed) |
| Regression tasks (`npm run test:tasks`) | PASS (exit 0) |
| Edge Deno suites (`deno test --no-config --no-lock --unstable-sloppy-imports --allow-env --deny-net --allow-run --allow-read tutor-system/supabase/functions/assessment-api/index.test.ts tutor-system/supabase/functions/assessment-api/classifierAudit.test.ts tutor-system/supabase/functions/ai-api/index.test.ts`) | PASS (120/120) |
| Edge Deno type check (`deno check --no-config --no-lock --unstable-sloppy-imports` on `assessment-api/index.ts`) | PASS (exit 0) |
| Production frontend build (`npm run build` with inert env) | PASS (`main.c11f5277.js`, `main.3170ec88.css`) |
| Whitespace check (`git diff --check`) | PASS (exit 0) |
| `phishingtrainingprogram-code-smell-monitor` (`--repo tutor-system --scope src/services`) | Freshness `stale` (provisional on `constraints`, `coverage`, `data-access`, `rules`); external `jscpd`/`knip`/`madge`/`depcheck` unavailable in worktree (`--install never`). Across all touched files: **0 ESLint errors**, **0 `tsc --noEmit` diagnostics**, **0 `gitleaks` hits**, **0 `local:data-access` or `behavioral_redundancy` findings** (1 pre-existing unused-var ESLint warning in `ecologicalTutorCall.test.ts:210`). |

## Exact artifact manifest

SHA-256 values are file bytes.

| Artifact | SHA-256 |
| --- | --- |
| `evals/promptfoo/tutor-classifier-agreement/2026-12-12-within-kp-hierarchy/prompts/v34-within-kp-hierarchy.json` | `456e59b6cba7816dbc759a598cbea4030740bb1feb09274e699776cf91469637` |
| `evals/promptfoo/tutor-classifier-agreement/2026-12-12-within-kp-hierarchy/scenarios-6.json` | `15d1ce704fd9a5a324aec9d766dfd97e1cfb2a867c49181fefdc10bcfc468eff` |
| `tutor-system/src/services/learningAnalysisPrompt.ts` | `58154c84e5d4d41bdbc20733009e2b66ac2743c8a9a79fa0c07911d5c54c373a` |
| `tutor-system/src/services/prompts/activeTutorAgentPrompt.ts` | `1d7e3ca371d7554538fde4677919eefe7a8751558de39cca4ee50f0dd49f750e` |
| `tutor-system/src/services/detectionTemplates.ts` | `b9cbeb115f6baedffd8b709b1a96973a89825f4fa4f4737892e37fc4c91c1807` |
| `tutor-system/src/services/demoRoomTemplates.ts` | `9f4608c6ba26ecf4a334b20e5ef37bee5e8de1a075a38073e00a5c8966001846` |
| `tutor-system/scripts/seed-behavior-demo-templates.js` | `23f316adbabea00e134ac9bc2cf7263bc81911099dfc6b2b09592afcf749d322` |
| `tutor-system/scripts/database/2026-12-12-within-kp-hierarchy-templates.sql` | `f730757c18f45cc621804fdcc9df433b298ce0ef80405be1bf281a3d8f3ba820` |
| Local build `tutor-system/build/static/js/main.c11f5277.js` | `856d09e8ae369879ea49841858649d9dbac096703a68ff80001d196c5774c7e2` |
| Local build `tutor-system/build/static/css/main.3170ec88.css` | `c410d2ec930035a368c5cb39e2b99a627fa6c24b27890e7234ec04d19e749170` |

## Open release acceptance

- [x] Multi-agent debate review (`review-with-multi-debate`) converged with all blocking criteria satisfied (Round 2 `review-r2` at `bd992f9a`: 3/3 PASS across `c1`–`c5`, confidences 0.94 / 0.98 / 0.96).
- [x] PR #152 opened against `no_sign_up` with CI checks green (`isolation-harness`, `frontend-build`, `frontend-jest`).
- [x] Staging (`ciubrzggdqesgvfkpolj`): acquired project lease, verified target rows and `OAI_MODEL`, rollback dry-run + applied template SQL, deployed `assessment-api` (`--use-api` v93 → v94), verified bundled source parity (`verify-edge-source.js`), ran live journeys (`tutor-response` PASS, `assessment-answer` PASS, plus `transfer-status-events` / `assessment-delivery` deterministic pass with recorded semantic observation) + cleanup, released lease.
- [x] Integration: merged PR #152 into `no_sign_up` (`9154fcc9717c59ba49b9126b45dbbd4c6f586a89`), froze integrated commit SHA, and verified exact artifact parity with staging-verified files (`verify-edge-source.js` `matches: true` against `9154fcc9`).
- [x] Production (`zgbufaxooqxeabewktzd`): verified preconditions, rollback dry-run + applied exact integrated template SQL (`f730757c...`, 4/4 rows), deployed exact integrated `assessment-api` (`--use-api`, v31 → v32), verified bundled source parity (`matches: true`), verified Render frontend bundle (`https://phishingtrainingprogram.onrender.com`, `/static/js/main.569dcebd.js`), ran selected production live journeys (`tutor-response` PASS, `assessment-answer` PASS) + cleanup, closed acceptance.

## Staging evidence (`ciubrzggdqesgvfkpolj`, candidate `bd992f9a`)

- **Project lease:** Acquired `tags/verification-locks/ciubrzggdqesgvfkpolj` (tag SHA `910c40b4ba31c38c9129380235825cddb0ef31e1`, commit `bd992f9a92ab46a368f97643c650d5f643d4e6e8`), borrowed via `PTP_COORDINATION_LEASE` across all browser runs, and released after cleanup (`scripts/staging-coordination.js release`, exit 0).
- **Template data SQL (`f730757c18f45cc621804fdcc9df433b298ce0ef80405be1bf281a3d8f3ba820`):**
  - Pre-apply snapshot saved locally; rollback dry-run passed.
  - Applied and verified all 4 global `room_templates` rows (`Account Security Alert Scam`: 5 KPs / 8 tasks; `Nintendo Switch Deal Scam`: 5 KPs / 9 tasks; `iTunes Gift Card Survey Scam`: 5 KPs / 10 tasks; `Phone Number Phishing Training`: 5 KPs / 8 tasks; `all_areas_in_prompt: true` on all 4).
- **Edge Function `assessment-api`:**
  - Deployed via `tutor-system/scripts/deploy-assessment-api.js --deploy ciubrzggdqesgvfkpolj` (no Docker): **version 93 → 94**, `verify_jwt: false`, `source_sha256: ad3d2636...`, `ezbr_sha256: 64df247e...`.
  - Source parity verified via `tutor-system/scripts/verify-edge-source.js ciubrzggdqesgvfkpolj assessment-api bd992f9a`: `matches: true` (exact byte match to `bd992f9a`, including `learningAnalysisPrompt.ts` `58154c84...` and `activeTutorAgentPrompt.ts` `1d7e3ca3...`).
- **Live browser E2E (`E2E_TARGET=staging`, local CRA on free port `3127` targeting `ciubrzggdqesgvfkpolj`):**
  - `tutor-response` (`staging-template-20261212215300-62939d56`, room `3630671f-b40d-48ed-b28b-e1da6d407436`): **PASS**. Verified `ai-api` request payload includes v3.4.2 hierarchy and authoritative progress rules (`has_v342_hierarchy: true`, `has_v342_authoritative: true`), provenance matched, fixture cleanup **PASS**.
  - `assessment-answer` (`staging-template-20261212220014-ec394582`, rooms `d6b6b8f0-c0f8-4a4f-a55f-6c9f776221dd`, `79be49a2-e53c-493d-bd66-adcffbadbba5`, `286de02f-30b0-46ee-8df3-17d1dae1ca89`): **PASS** across passed, failure, and cancellation sub-flows; fixture cleanup **PASS** on all 3 rooms.
  - `assessment-delivery --condition=exit` (`staging-template-20261212214442-12fa208a`) and `transfer-status-events` (`staging-template-20261212214533-31c99329`, room `286de02f-30b0-46ee-8df3-17d1dae1ca89`): deterministic pipeline passed (message persisted, `assessment-api` `analyze_message` HTTP 200, learning events applied, `vote_retries: []`, fixture cleanup **PASS**); both stopped on the same known semantic fixture expectation documented in the 2026-12-11 release record (tentative URL observation `"I notice the link says testdrive.info, but I'm not sure whether that is the real social media website."` labeled `demonstrated_understanding` rather than legacy `initial_signal` — recorded as a model observation per `supabase-release-workflow.md` Verification Scope).
  - `checklist-coverage` (`staging-template-20261212215918-2d233c6b`): timed out waiting for `textarea.comment-input-field` due to pre-existing harness gap (`checklist-coverage.js` does not click `"Join as learner"` after explicit enrollment was added); fixture cleanup **PASS**.

## Production evidence (`zgbufaxooqxeabewktzd`, integrated commit `9154fcc9`)

- **Integrated commit & parity:** PR #152 merged into `no_sign_up` at `9154fcc9717c59ba49b9126b45dbbd4c6f586a89`. `verify-edge-source.js ciubrzggdqesgvfkpolj assessment-api 9154fcc9` confirmed `matches: true` between the staging-verified bundle and the merged `no_sign_up` source before production mutation.
- **Template data SQL (`f730757c18f45cc621804fdcc9df433b298ce0ef80405be1bf281a3d8f3ba820`):**
  - Pre-apply snapshot saved locally (`prod-room-templates-pre.json`); rollback dry-run passed.
  - Applied at `2026-12-12 22:14:13+00` and verified all 4 global `room_templates` rows (`Account Security Alert Scam`: 5 KPs / 8 tasks; `Nintendo Switch Deal Scam`: 5 KPs / 9 tasks; `iTunes Gift Card Survey Scam`: 5 KPs / 10 tasks; `Phone Number Phishing Training`: 5 KPs / 8 tasks; `all_areas_in_prompt: true` on all 4).
- **Edge Function `assessment-api` (`ai-api` unchanged at v10):**
  - Deployed from integrated commit `9154fcc9` via `tutor-system/scripts/deploy-assessment-api.js --deploy zgbufaxooqxeabewktzd` (no Docker): **version 31 → 32**, `verify_jwt: false`, `source_sha256: ad3d26367a1fafc006dc51308784d61e38d96ade77841e71c44d7e8363c28cba`, `ezbr_sha256: 0967a6d982ba352655a7a56ebf3a3580fbd788c59acf961408949ce906b76782`.
  - Source parity verified via `tutor-system/scripts/verify-edge-source.js zgbufaxooqxeabewktzd assessment-api 9154fcc9`: `matches: true` (bundle SHA `8dba56b8b7c4e61870d9a2479b5e1b5441c1e95fac39d3b47a5098e9ccda0539`, exact byte match to `9154fcc9`).
- **Render production frontend (`https://phishingtrainingprogram.onrender.com`):**
  - Auto-deploy confirmed serving `/static/js/main.569dcebd.js` containing the v3.4.2 within-KP hierarchy and authoritative progress prompt rules (`HAS_HIER=1`, `HAS_AUTH=1`).
- **Live production browser E2E (`E2E_TARGET=production`, `E2E_APP_URL=https://phishingtrainingprogram.onrender.com`):**
  - `tutor-response` (`production-template-20261212221647-7c57a35d`, room `3630671f-b40d-48ed-b28b-e1da6d407436`): **PASS**. Verified `ai-api` request payload carries v3.4.2 hierarchy and authoritative progress rules (`has_v342_hierarchy: true`, `has_v342_authoritative: true`), provenance matched, fixture cleanup **PASS**.
  - `assessment-answer` (`production-template-20261212221805-64d0567f`, rooms `d6b6b8f0-c0f8-4a4f-a55f-6c9f776221dd`, `79be49a2-e53c-493d-bd66-adcffbadbba5`, `286de02f-30b0-46ee-8df3-17d1dae1ca89`): **PASS** across passed, failure, and cancellation sub-flows; fixture cleanup **PASS** on all 3 rooms.
