# Consolidation Auto-Cover Release Record

Intent: record why a reviewed consolidation turn now forces all of the learner's targets to Covered, and the evidence for its staging and production release.

Date: 2026-12-07. Release commit: `3b83c72a` (PR #133, candidate `0fd88fe8`).

> Superseded the same day by the TEMPORARY minimum-dialogue revision (learner must have ≥3 messages): see [its record](documentation_update_record_v2026_12_07_consolidation_cover_min_dialogue.md). The function hash below is no longer live after that release.

## Change

| Item | Value |
| --- | --- |
| Trigger | November 2026 production: 22 sent `consolidation` turns in 17 rooms; 18 still had open targets (37 open items, all `transfer_v1` per-learner checklists replying to a student message). |
| Behavior | `send_reviewed_tutor_response`: when `p_raw_instruction='consolidation'` and the final turn is not Guard, every non-deleted, non-covered item of the replied-to learner's active checklist receives a `spontaneous_transfer` event through `apply_learning_event_v1` (→ `covered/good`, coverage evidence, `checklist_updates` `updated_by='tutor'`, inbox `applied`). Other instructions, Guard turns, null or tutor parents, deleted items and other learners are unchanged. Errors raise and fail the send. |
| Analysis tag | Forced rows carry inbox dedupe key `consolidation_auto_cover:<tutor_message_id>:<item_id>`, evidence text `Closed by the tutor consolidation turn`, explanation `consolidation_auto_cover`. Exclude these when measuring classifier coverage. |
| Scope | SQL only; response contract unchanged. The checklist panel refreshes via the existing `checklist_items` realtime subscription. |
| Release owner | Claude agent, worktree `consolidation-turn-cover-patch-20261207`. |

## Artifacts

- SQL: `supabase/archived_migrations/20261207000000_consolidation_auto_cover.sql`, SHA-256 `fa0a48991526e02baa552590f92de0fc9a18bfca1a5f4ead718ae983c3d70540`. It aborts with `BASELINE_DRIFT` unless `send_reviewed_tutor_response` md5 is `ea2a88e4f7f74f562f5b15d70c2e8237` and `apply_learning_event_v1` md5 is `be7a3e9d6d6d80772ff3c4fcb341f580`.
- Resulting `send_reviewed_tutor_response` md5: `8523743a515940639e127391cd05577b` (local Green, staging and production).
- Test: `supabase/tests/consolidation_auto_cover.sql` (rollback-only).

## Local Validation

- Fresh production export `~/.transfer-assessment-pg17/runs/baseline.hK0Oqk9J`, restored as `consolidation_cover_baseline_20261207` (PostgreSQL 17.11 local; hosted 17.4) using the 2026-12-06 support-schema setup.
- Parity of touched objects identical on production, staging and local: functions `9c66c83a…` (68), triggers `017bee8c…` (29), constraints `a3eb0b46…` (50), relation owner/ACL/RLS `9939446f…` (9). Logs: `parity-*.json|txt`.
- Red (unmodified baseline, disposable DB): `ERROR: learner targets not all covered/good`, exit 3 (`red.log`).
- Green (exact SQL as `postgres`, then test): `NOTICE: consolidation_auto_cover: all assertions passed`; owner `postgres`, ACL unchanged, SECURITY DEFINER, `search_path=public, private` (`green.log`). Disposable databases cleaned.
- PR CI: `isolation-harness`, `frontend-jest`, `frontend-build` passed (run 47822140076).

## Staging `ciubrzggdqesgvfkpolj`: verified

- Lease acquired for `0fd88fe8`, released after checks. Preconditions matched baseline.
- Exact SQL applied via Management API at 2026-12-07T12:41:50Z; catalog matches Green.
- Test run in a rolled-back transaction: no error; control `ASSERT false` confirmed assertion failures surface through this channel. Fixture users remaining: 0.

## Production `zgbufaxooqxeabewktzd`: verified

- Lease acquired for integrated commit `3b83c72a` (SQL byte-identical to staged candidate), released after checks. Parity recheck unchanged.
- Exact SQL applied via Management API at 2026-12-07T12:42:57Z; catalog matches staging.
- Rolled-back test: no error. Fixture users remaining: 0.
- Evidence: `output/staging-release-consolidation-0fd88fe8/` and `output/production-release-consolidation-3b83c72a/` in the release worktree (untracked).

## Open Items

- Issue #130 (unreleased, migration `20261207072203_structured_learning_fields.sql`) replaces `apply_learning_event_v1` and adds `guard_structured_learning_fields`, which rejects Covered without per-field evidence. After #130, this patch would make consolidation sends fail for structured items. #130 must integrate with this function before release (comment on PR #133).
- This is a display patch; tutor/classifier disagreement remains unfixed. Historical November sessions are not backfilled.
