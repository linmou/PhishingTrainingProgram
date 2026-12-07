# Shared classifier provider audits — issue #125

Intent: record the exact implementation, verification gates and release state for classifier audit parity.

Updated: 2026-12-06. Baseline commit: `d16761595e0a4c90f3ca3f42f41f8157f58d7e64`.
Issue: https://github.com/linmou/PhishingTrainingProgram/issues/125
Release owner: Codex main agent, batch `issue-125-classifier-audits`.

## Changed contract

The shared `assessment-api/analyzeMessage` records every provider attempt for phishing and cyberbullying through the existing service-owned `record_transfer_provider_attempt_v1`. Each record includes the actual provider request, request hash, raw response, configured model, attempt identity, finish reason and error. Provider credentials remain in the HTTP header, outside the audit payload. The combined analysis remains the public operation result; raw provider records remain private.

Audit persistence failure prevents progress application. Completed-message replay skips provider calls and additional audit rows. Format repair retains the same attempt identity with ordinal 2; the three independent votes retain distinct identities. This change does not alter prompts, voting, model selection, eligibility or learner judgments. Historical phishing inputs cannot be recovered by this forward-only fix.

Room deletion must remove audit rows for either subject before foreign-key cascades. Existing cyberbullying-specific progress cleanup and Guard behavior retain their scope. SQL must be verified and deployed before the Edge change.

## Verification scope and gates

- Local: handler tests for both subjects covering request/response fidelity, hashes, credentials, HTTP/network/truncation failures, repair, audit-write failure and completed-message replay. Run the existing handler suite to detect mock/API regressions.
- Database: inspect both hosted contracts; fresh production baseline, source/executor parity, expected Red and Green cleanup/permission/isolation assertions in the existing local validation cluster.
- Before PR: scoped before/after code-smell-monitor evidence and three independent review-with-multi-debate reviewers, with blocking criteria passing.
- Staging (`ciubrzggdqesgvfkpolj`): lease the exact committed candidate, SQL before Edge, verify source hashes and private API/audit persistence for tagged phishing and cyberbullying fixtures; replay and room-deletion cleanup must pass.
- Integration: PR CI and review pass; automatic merge authorized by the user. Compare merged source with staging artifacts before promotion. No frontend contract changes; existing production frontend remains compatible.
- Production (`zgbufaxooqxeabewktzd`): recheck prerequisites, promote exact integrated SQL/Edge, repeat the scoped live checks, verify cleanup, archive SQL and close issue only after acceptance.

## Local results

The original phishing repair tests failed with zero audit rows (expected four/six), while cyberbullying passed. After removing the practice-type gate and updating existing RPC fixtures, 81 handler tests passed. Independent review identified that non-JSON responses were previously discarded. The repaired candidate retains JSON values or original non-JSON text; unreadable response streams record null with AI_PROVIDER_ERROR. Both subjects now cover text HTTP errors, malformed success bodies, JSON primitives and stream-read failures as well as the original cases. Detailed logs are under ignored `output/issue-125/`.

The initial locked Deno invocation failed because remote `tslib@2.8.1/denonext/tslib.mjs` no longer matched its recorded hash. Explicit `--no-lock` execution passed, including the existing nested production-module type-check test. No lockfile or dependency version changes are part of this fix. This is a validation environment limitation, not evidence that remote dependency reproducibility is repaired.

The generic smell monitor runs are in `tutor-system/.code-smell-monitor/issue-125-before`, `issue-125-after` and final `issue-125-after-capture`. Its formal result is `incomplete`: existing CRA test type errors, a type-only import cycle, dependency findings and partial Deno import resolution remain. The before/final raw tsc, Madge, depcheck, normal/production Knip and behavioral outputs are byte-identical; duplication is unchanged at two clones/15 lines. Supplemental Deno type-check and new-test lint passed, ESLint over the three handler/test files had zero errors and one existing unused `TransferProgress` warning, and Gitleaks 8.30.1 found no secrets in the handler directory. A broader history scan produced 1,626 historical candidates outside the assessment-api paths; it does not establish a clean repository history. Callback complexity increased from 21 to 22 for explicit response-read/parse handling; the outer function remains 15. Scoped change quality passes with these explicit limits; this is not a clean full-repository scan. Python/mypy is not applicable to TypeScript/SQL changes.

## Delivery status

Local database validation passed against a fresh production export at `/Users/admin/.transfer-assessment-pg17/runs/baseline.GuK61FOe` (baseline database `classifier_audit_125_baseline_20261206`). Hosted/restored catalog parity includes relevant functions/owners/ACLs, tables/RLS, constraints, policies, indexes/default grants, role properties and database ACL/settings. Local PostgreSQL 17.11 versus hosted 17.4 is a minor-version difference; the change uses existing PL/pgSQL DELETE and trigger semantics. Restore required reproducing explicit owner grants on two tables before parity matched.

Migration `20261206233923_classifier_audit_room_cleanup.sql` SHA-256: `757a9d98509750d1012ecd9c4826da6cd2ab91c7ea7a68fdbcd7917b122297b2`. Test `supabase/tests/classifier_audit_cleanup.sql` covers both subjects with Guard on/off, private access, idempotent attempt identity, rollback and preservation of another room's audit. `red.log` records the expected phishing foreign-key failure; `green.log` records success after exact migration application and preservation of function ownership/permissions/configuration, unrelated functions and existing audit contents. Disposable Red/Green scenario databases were cleaned.

An existing unrelated limitation was independently reproduced on the unmodified baseline: browser-role cyberbullying deletion fails because `trigger_update_checklist_progress` cannot execute `update_checklist_progress`. The cyberbullying deletion test therefore uses the service role used by fixture cleanup; phishing deletion uses anon with an empty checklist. The older broad `cyberbullying_practise.sql` also fails an obsolete expected error-code assertion on baseline; it is not reported as passing. See `cyberbullying-baseline-delete.log` in the same baseline directory. These findings do not establish complete browser deletion coverage for rooms with checklist items.

Implementation and local database validation complete. Three independent reviewers passed all five blocking criteria for the repaired candidate, and the strict provenance-aware local-to-PR gate accepted `125_classifier_repaired`. The original failed audit is retained alongside the repaired audit under ignored `audits/`. No merge or hosted mutation yet. Earlier staging SQL calls timed out through both Supabase MCP and the Management API (HTTP 544), and a REST wake request returned HTTP 526 at the hibernation-pool origin. A subsequent MCP health check completed without issues and a read-only SQL query succeeded against PostgreSQL 17.11. The service blocker has cleared; staging acceptance remains open.

Preflight MCP confirmed staging and production cleanup function definitions matched (`bb9f1d0c3db4871be0752a250d9b15ac` MD5) with identical postgres owner, owner-only ACL, SECURITY DEFINER and search_path. The audit/context/application RPC definitions and permissions also matched. Candidate Edge source manifest SHA-256 is `2f994810ebe59d5dc803cbdaed275e1a3f5e35dadeb4dc9be201a5a03f08d8b8`. Hosted source comparison found two inherited dependency files differ from the baseline checkout in both environments (`ecologicalTutorCall.ts` and `activeTutorAgentPrompt.ts`). AST/source comparison proved both imported assessment request builders and their three transitive helpers are byte-identical; changed tutor-chat code and prompt constants are not consumed by these exports. Evidence: `output/issue-125/assessment-dependency-comparison.json`. Release owner owns these inherited artifact dependencies; no separate ai-api deployment is included.

## Staging verified — awaiting production release

PR: https://github.com/linmou/PhishingTrainingProgram/pull/126. Candidate `7f7c598b940c3d96c15b7e7e72af548b905f4ba8` passed all three GitHub CI jobs and hosted code review without findings. The named owner acquired the exact-candidate staging lease before mutation. At 2026-12-07 00:02 UTC, MCP applied the exact SQL; the complete transactional cleanup/permission/isolation/rollback assertions passed on staging. Cleanup function post-migration MD5 is `bd7e547e5c6c70f1766a8197aa0c2ab9`; owner, ACL, security and search_path remained unchanged.

Assessment-api staging version 88 was deployed after SQL. Source manifest is the candidate hash above; bundle hash `bdf1b83a6fe08494ebe31a6b9cdf9958dda31a9a7ff51fa3952a4ef08588e963`. Downloaded original source comparison matched every deployed file to candidate commit. Existing required provider secret names were confirmed by deploy tooling.

Real-provider API acceptance passed for phishing and cyberbullying: three persisted votes each, complete request/hash/response metadata and message bindings, completed-message replay without new calls/audits, persisted completion marker, and direct room deletion removed audits. Existing progress children were deleted first; audit rows remained until the room trigger ran. All room data and tagged users were removed. Evidence: `output/issue-125/issue125-staging-2026-12-07T00-02-45-121Z/report.json`, provider-attempt pairs, `staging-deploy.json`, `staging-source.json` and `staging-live.log`. The owner released the staging lease after acceptance and cleanup.

Production acceptance remains open. Trigger: current PR CI/review pass, merge to `no_sign_up`, verify integrated SQL/Edge equality and current staging/production prerequisites, then promote SQL before Edge and repeat the same live/SQL acceptance. This evidence-only documentation update does not change the tested deployable artifacts.
