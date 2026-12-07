# Structured knowledge-point coverage

Intent: record the user's coverage decision, its implementation scope, and evidence required before release.

Date: 2026-12-07. Source baseline: `164fed6f`. Owner: Codex main agent.
Status: implementation and deterministic validation complete; model acceptance failed; draft PR [#131](https://github.com/linmou/PhishingTrainingProgram/pull/131), no hosted deployment or release.

## Decision and existing authority

The user required: “Covered must be from the coverage of both observation and behavior”, requested structured knowledge-point fields, and required `covered` to cover all fields. T02 already requires both tasks; T02.2 prohibits premature whole-point completion. TA02 now states the component coverage requirement explicitly. Constitution 1.1 P2/R1 and P4/H4 support this interpretation; no constitutional priority changes. On 2026-12-07 the user explicitly chose to preserve historical results without re-evaluation and keep older targets historical, applying structured targets to new sessions. New-policy initialization must not rewrite an existing learner checklist.

Learning fields are distinct from identifiers, titles, and metadata. Each required field needs attributed learner evidence. Multiple fields may share a quote only when that quote demonstrates each field's meaning. Valid evidence can accumulate over successive learner messages. Observation alone cannot cover a point whose behavior field remains unmet.

`covered` remains distinct from final-assessment completion under T09 and the status contract. Contradiction and assessment failure must invalidate the relevant completion evidence before recovery; prior evidence cannot silently repair a contradiction. Existing historical coverage is not proof of separate field evidence.

## Changed factors and verification scope

Planned changes: structured target definitions and authoring/storage, analyzer input/output and prompt, component evidence persistence, deterministic coverage aggregation, and tutor progress presentation. Preserve target wording when separating existing labelled fields. Older definitions lacking both tasks require explicit conversion rather than invented requirements or automatic coverage.

Selected release scope: interacting schema, classification, lifecycle, and identity changes. Required local checks include migration parity and permission checks, handler/domain tests, component accumulation and contradiction/recovery, and authoring/save/reopen integration. Required staging and production checks include exact-artifact deployment, real-provider observation-only versus both-components cases, persisted field evidence, learner ownership isolation, assessment eligibility, and fixture cleanup. Main agent owns inherited classifier-audit dependencies from `164fed6f` and shared deployment coordination.

## Evidence and open work

- Inspected T02, T02.1, T02.2, TA01–TA04, T09, the status contract, the analyzer prompt and event consumer.
- Main checkout contains unrelated changes; implementation is isolated in worktree `structured-knowledge-coverage`, branch `feat/structured-knowledge-coverage`.
- Production read-only inventory on 2026-12-07 found 687 nondeleted checklist items: 494 `legacy_v1` historical items and 193 `transfer_v1` items. Of the latter, 87 contain both literal Observation/Behavior task labels and 106 do not. All checklists are marked active, so that flag cannot select current curriculum. This is a format inventory, not a coverage-quality score.
- Historical re-evaluation policy is resolved: no historical results or definitions are migrated; new sessions receive structured targets.
- [Structured conversion candidate](../ai-behaviors/structured-knowledge-points.json): 28 phishing/privacy points and five shared cyberbullying points retain all source wording and order as separate fields. Five unlabelled General Scam Indicators remain in a separate definition-review list. A read-only Node comparison reconstructed each point's content (normalizing task labels/whitespace only) and passed for all 33; `git diff --check` passed. This verifies data preservation, not runtime behavior.
- TA02 and the status contract now state all-field coverage, accumulated learner evidence, consumer enforcement, and the distinction from final assessment. These are working specification changes, not a completed experimental version.
- Read-only schema review confirmed that enforcement must include `apply_learning_event_v1`, `apply_transfer_message_analysis_v1`, the context/initialization RPCs, manual `edit_room_checklist_v1`, target-edit invalidation, and the private guards. Edge-only validation would leave manual and database event paths able to bypass the invariant.
- The owner resolved both historical/curriculum boundaries. A complete structured definition cannot be inferred from an old coverage label or a single unlabelled task; old records remain under their original policy.
- Runtime implementation, model evaluation, local migration checks, staging, merge, and production verification are in progress or pending. Resumption owner: Codex main agent, branch `feat/structured-knowledge-coverage`.

## Local implementation verification

- Database migration and historical digest checks passed against a fresh production-equivalent local baseline, including two-session concurrency, Guard replay, revision invalidation, manual bypass rejection and field accumulation. Exact SQL hash, baseline parity and retained failure logs are in the [database validation record](documentation_update_record_v2026_12_07_structured_fields_database.md).
- Assessment Edge tests passed: 92 tests (68 handler and 24 audit). Deno typecheck passed with `--no-lock`. The existing remote tslib integrity mismatch prevents locked validation; this change does not repair that dependency-lock issue. TypeScript/Deno are the applicable type checks; mypy cannot parse these TypeScript files.
- Focused frontend verification initially passed 140 tests across 12 suites. The production React build passed, with existing lint warnings in ImageUpload, imageUpload and parameterConfig.
- Full regression initially exposed 34 failed tests across eight suites (164 suites / 1689 tests passed). Failures were old flat-only initialization fixtures, old form selectors, and stale mock rereads after authoritative progress refresh. Corrections retained the original identity, ordering and progress assertions. Final complete rerun passed: 172 suites, 1723 tests, 62 skipped, no failures; private machine-readable result `/tmp/structured-fields-regression-final.json`. Auth tab-identity's 26 tests also passed with unchanged sign-out assertions.
- Build-only assessment-api bundling succeeded against staging without deploying: version remained 89, candidate bundle version 90. This checked an intermediate candidate and is not deployment or final artifact evidence.
- Model candidates 01–03 did not pass acceptance. Candidate02 had a false full-coverage judgment and suppressed later recovery evidence; candidate03 still suppressed the recovery update in all three development repetitions. Failed inputs/outputs and independent audits are retained in the evaluation package. A controlled input ablation is investigating whether exposing stored proofs causes that suppression. No hosted mutation is authorized by a failed model gate.
- The controlled recovery ablation removed only stored `field_evidence` from classifier input: all three calls produced complete current field judgments, versus three empty outputs with stored proof. Candidate04 therefore separates current evidence classification from database accumulation. The caller-selected checkpoint budget was extended from 500 to 750 calls for one complete comparable iteration, preserving acceptance thresholds and fresh holdouts; it was not a user-imposed spending cap. Candidate04's final verdict is below and in the [executed evaluation record](../../../evals/promptfoo/learning-progress-analyzer/structured-fields/2026-12-07-all-fields-coverage/run-record.md).

## Current acceptance and resumption

Candidate04 completed at 606 provider calls across the investigation. Recovery passed all three repetitions and response validity was 100%, but fresh holdout ensemble macro-F1 was 0.74825 and overall macro-F1 was 0.88018, below the required threshold. Three false-full cases repeated in all three votes. Independent post-run label review confirmed missing recognition, a missing required extension-removal action, and missing required time redaction; frozen labels were retained. The audit also found a development observation being misclassified as contradictory behavior, which could erase valid earlier proof. Both the behavioral gate and independent refinement audit require changes. These are semantic errors, not database coverage aggregation failures.

Implementation commit `570ca0a` passed all three GitHub CI jobs: `isolation-harness`, `frontend-jest`, and `frontend-build`. Subsequent browser harness/evaluation evidence commits require their own current CI result. The opt-in `structured-status-events` journey and adapted `checklist-management` journey are prepared with offline checks; neither has run against a hosted candidate. Scripted learner inputs and real-provider classification are explicitly distinguished in the journey evidence.

No shared staging lease was acquired and neither hosted project was changed. A read-only staging MCP preflight returned an internal tool error; it did not run a migration. Main agent remains release owner. Next step: resolve the classifier strategy, pass the unchanged behavioral gates, then execute PR review, leased SQL-before-Edge staging verification, merge-before-production, exact artifact promotion and live cleanup. A stronger-model comparison versus continued current-model refinement was presented to the user; no model switch or release waiver has been assumed.
