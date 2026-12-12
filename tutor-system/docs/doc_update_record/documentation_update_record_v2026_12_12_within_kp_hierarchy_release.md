# Within-KP hierarchy v3.4.2 & 6-scenario KP v3 release — 2026-12-12

Intent: preserve the validated v3.4.2 within-KP shallow-to-deep entailment prompt bundle, updated 6-scenario KP v3 template inventory, local verification and code-smell evidence, exact artifact hashes, and staging-to-production release acceptance.

Updated: 2026-12-12. Baseline commit: `6ca12553` (`origin/no_sign_up`). Spec/eval commits: `b392e93a`, `f8c72fa2`.
Release owner: **Antigravity (this session)**. Batch: `within-kp-hierarchy-v342-2026-12-12`.
Branch: `feat/within-kp-hierarchy-v342` (worktree `PhishingTrainingProgram-worktrees/within-kp-hierarchy-v342`).
Integrated release commit: pending; merge status: topic branch only.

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
  - Privacy (30 sessions/arm): accuracy **90.1%** vs 78.9%, false-covered **4.85%** (39/804, of which 27 are `Contact Information Exposure` KP1 where the blind labeler required literal digits rather than "her phone number") vs 3.60% (37/1028), missed-covered **1.00%** (8/804) vs 11.19% (115/1028), gate blocks **12** vs 29, gold-complete wrap-ups **21/30** (29 consolidated, 1 transient error) vs 23/30 (30 consolidated, 0 errors), mean turns **6.43** vs 7.87.

## Local verification and code-smell evidence

Scope: **Interacting changes or shared orchestration**, per [Supabase release workflow](../supabase-release-workflow.md#verification-scope).

| Check | Result |
| --- | --- |
| Template seeder & SQL parity unit tests (`node --test tutor-system/scripts/seed-behavior-demo-templates.test.js`) | PASS (11/11) |
| Eval scoring unit tests (`node --test evals/promptfoo/tutor-classifier-agreement/2026-12-12-within-kp-hierarchy/scoring.test.cjs`) | PASS (7/7) |
| Focused Jest suites (10 suites: `detectionTemplates`, `demoRoomTemplates`, `learningAnalysisPrompt` SHA-256 parity, `ecologicalTutorCall` SHA-256 parity, `aiService.guardMode`, `systemPrompts`, `parameterEffectiveness`, `promptfooBrevityScaffold`, `transferTutorRequestV3`, `tutor_behavior_contract`) | PASS (10 suites, 110 passed, 6 skipped, 0 failed) |
| Regression tasks (`npm run test:tasks`) | PASS (exit 0) |
| Edge Deno suites (`deno test --no-config --no-lock --unstable-sloppy-imports --allow-env --deny-net --allow-run --allow-read tutor-system/supabase/functions/assessment-api/index.test.ts tutor-system/supabase/functions/assessment-api/classifierAudit.test.ts tutor-system/supabase/functions/ai-api/index.test.ts`) | PASS (120/120) |
| Edge Deno type check (`deno check` on `assessment-api/index.ts`) | PASS (exit 0) |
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

- [ ] Multi-agent debate review (`review-with-multi-debate`) converged with all blocking criteria satisfied.
- [ ] PR opened against `no_sign_up` with CI checks green.
- [ ] Staging (`ciubrzggdqesgvfkpolj`): acquire project lease, verify target rows and `OAI_MODEL`, rollback dry-run + apply template SQL, deploy `assessment-api` (`--use-api`), verify bundled source parity (`verify-edge-source.js`), run selected live journeys (`tutor-response`, `assessment-delivery`, `transfer-status-events`) + cleanup, release lease.
- [ ] Integration: merge PR into `no_sign_up`, freeze integrated commit SHA and verify exact artifact parity with staging-verified files.
- [ ] Production (`zgbufaxooqxeabewktzd`): verify preconditions, rollback dry-run + apply exact integrated template SQL, deploy exact integrated `assessment-api` (`--use-api`), verify bundled source parity, verify Render frontend bundle (`https://phishingtrainingprogram.onrender.com`), run selected production live journeys (`assessment-delivery`, `tutor-response`) + cleanup, close acceptance.

## Staging evidence (pending)

_To be recorded after staging execution._

## Production evidence (pending)

_To be recorded after production execution._
