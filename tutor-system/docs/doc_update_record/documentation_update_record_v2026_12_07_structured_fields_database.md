# Structured learning fields: database validation

Intent: preserve the database contract and reproducible local verification for issue #130, without equating local validation with hosted release.

Updated: 2026-12-07. Source baseline commit: `164fed6f`. Release owner: main agent; database implementation/validation: `coverage_schema_review`.
Status: local migration and SQL behavior tests passed. Staging and production deployment/acceptance belong to the main release record and remain unclaimed here.

## Adopted scope and contract

The user requires every field of a knowledge point to be demonstrated before `covered`, and explicitly limits the new policy to new sessions. Existing target definitions, learner results and evidence remain unchanged.

New checklist items contain `learning_fields` with exactly `observation` plus `behavior`, or `understanding` plus `behavior` for cyberbullying. Every value is nonempty. `area_text` is the display projection. `learning_fields_version` binds model results to the current definition. `field_evidence` records each accepted field verdict, quote, explanation, learner message and target revision. Historical items have null `learning_fields`.

New phishing checklists use `structured_fields_20261207`; new cyberbullying checklists use `cyberbullying_fields_20261207`. Initializing an existing learner checklist returns it unchanged. An existing historical checklist cannot acquire structured items or rewritten target meanings through the editor. Historic status handling retains the original SQL functions under private names.

The structured reducer accepts `component_signal` and `spontaneous_transfer` with current-message `field_assessments`. It validates field identity, verdict, quote, learner ownership, source chronology and target revision. The reducer merges evidence and derives the point event/state; the model does not independently authorize covered. Every field must be demonstrated for direct or spontaneous-transfer coverage. Same-situation recovery first becomes partial. Contradiction invalidates prior proofs; old messages cannot repair a later contradiction under another dedupe key. Component progress persists even when the point remains partial.

Manual covered/good updates require full field proof. Manual review clears stale proofs. Editing a field increments its revision, clears evidence and resets progress; existing assessment cancellation follows the changed status/target. Guard stores deferred evidence without progress changes and replays it in source-message order, rejecting stale revisions. Structured mutation locks use room, checklist, then item order.

## Baseline and parity

- Source: production `zgbufaxooqxeabewktzd`, fresh read-only export created 2026-12-07 07:29:17 UTC. No hosted mutations were performed by this worker.
- Private export: `/Users/admin/.transfer-assessment-pg17/runs/baseline.mPKpLuZI/`.
- Dump SHA-256: `c6dd46610bf38f2817afbc7fabdb45458225515836967b04b5f6b416c121a94f`.
- Role export SHA-256: `27c3ae843ecbe6abafabf5b6bc46e55342fdf42d120153c35aecd34057e0385d`.
- Restored baseline: `structured_fields_130_baseline_20261207`, existing local validation cluster socket `/Users/admin/.transfer-assessment-pg17/migration-validation/socket`, port `55433`. Bootstrap role `local_bootstrap` restored the source; migration and assertions ran as source-equivalent `postgres`.
- Source PostgreSQL 17.4, local 17.11. Both use the PostgreSQL 17 SQL, JSONB, PL/pgSQL, transaction and row-lock features exercised by this migration. The minor-version/platform difference does not change these catalog contracts; hosted acceptance remains required.
- Source-equivalent owner, UTF-8/ICU en-US locale, database ACL/settings, roles/options, required UUID/crypto extensions and `auth.uid()` dependency were reproduced before migration. No global roles were changed.
- Compared function definitions/owners/ACLs, relations/owners/ACLs/RLS flags, columns, triggers, constraints, policies, indexes, default privileges, schema grants, database metadata/settings and extension versions. All compared fingerprints match after restoring two explicit owner ACLs and public-schema USAGE omitted by the dump's default-grant assumptions.
- Membership roles and admin/inherit/set options match. The sole metadata difference is grantor provenance: local memberships were previously granted by `local_bootstrap`, hosted memberships by `supabase_admin`. This migration does not grant/revoke memberships, and the application and executor role capabilities match; no global membership rewrite was needed.
- Baseline setup, parity queries and exact results: `structured-local-setup.sql`, `structured-local-acl-repair.sql`, `structured-parity.sql`, `hosted-parity.json`, `local-parity.json` under the private export directory. `historical-baseline.json` preserves pre-migration row digests.

## Executed verification

Migration artifact: `supabase/migrations/20261207072203_structured_learning_fields.sql`, SHA-256 `8919f930b65c3eaecb8130159a15625896814a7b4ba475a2bcdfe0d56d0aff36`.

Tests: `supabase/tests/structured_learning_fields_before.sql`, `structured_learning_fields.sql`, and the three `structured_learning_fields_race_*.sql` files. The first test snapshots all historical checklist definitions, status history, coverage evidence and private learning events; it excludes only the three newly added columns when comparing item rows.

| Check | Observed result | Evidence |
| --- | --- | --- |
| Red against fresh unmodified baseline | Failed at `New unstructured checklist accepted`, exit 3: the old initializer accepts a new flat-only target | `scenario-1Q3NGz/lease.json`; `baseline.mPKpLuZI/structured-red.log` |
| Green against same baseline plus migration | Both SQL assertion groups passed, exit 0; historical digests unchanged | `scenario-6gLytI/lease.json`; `baseline.mPKpLuZI/structured-green-final.log` |
| Two-session direct reducer versus analysis RPC | Session A held observation locks; session B waited, merged behavior, and reached covered with both proofs present; both exit 0 | `scenario-GL5Tvv/lease.json`; `baseline.mPKpLuZI/structured-concurrency.log` |
| Owned disposable databases | All scenario databases removed by the ownership-checking helper | Each listed lease records cleanup |

Green checks cover incomplete fields, observation-only partial progress, later behavior completion, additional partial proof persistence, idempotency, quote rejection, other-learner rejection, manual status/understanding bypass, field contradiction/recovery, stale old-message repair, stale target revision, versioned target editing, historical initialization unchanged, mixed-policy rejection, function execute permissions, cyberbullying initialization, Guard defer/replay, spontaneous-transfer field gating, null verdicts, malformed verdict-only proofs, and all-fields-at-once recovery remaining partial.

Commands ran through `scripts/database/disposable-database.js --template structured_fields_130_baseline_20261207` with the configured PostgreSQL 17 `psql -U postgres -X -v ON_ERROR_STOP=1`. Red passed the before/assertion files; Green additionally applied the migration between them. The concurrency run applied migration/setup/session A in one owned clone, started session B after `OBSERVATION_LOCKS_HELD`, and verified the final merged row before helper cleanup.

## Failures retained and release limits

An initial diagnostic run failed on an unqualified PL/pgSQL event variable; the explicit block qualifier fixed it. The expanded Guard test then exposed the audit payload replacing the original `component_signal` kind with its derived event; keeping the original model kind and a separate `derived_kind` fixed replay. Failed traces remain under `scenario-OpGiRN` and `scenario-BrCJng`. Later source-order/revision Guard protection and lock-order corrections were rechecked on the fresh baseline.

This validation establishes database behavior and preserved historical rows. It does not establish model semantic accuracy, browser behavior, deployed artifacts or production acceptance. The main release owner must verify those against the integrated candidate, hold the staging lease, and retain the exact SQL hash through staging and production.
