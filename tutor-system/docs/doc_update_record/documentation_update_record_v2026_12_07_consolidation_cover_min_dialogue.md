# Consolidation Auto-Cover Minimum-Dialogue Release Record

Intent: record the TEMPORARY consolidation auto-cover display patch as revised with a minimum-dialogue condition, its caveats, how to revert it, and the release evidence.

Date: 2026-12-07. Release commit: `ef1fe1a2` (PR #135; first patch: PR #133, [release record](documentation_update_record_v2026_12_07_consolidation_auto_cover.md)).

## Status: TEMPORARY display patch

`send_reviewed_tutor_response` forces learner targets to Covered to hide tutor/classifier disagreement. It is not a learning judgment. Remove it once the AI tutor and the coverage classifier are fixed.

## Trigger Conditions

All must hold for a reviewed tutor turn:

1. Raw AI instruction is `consolidation`.
2. The final turn is not Guard.
3. The parent message is a student message in the room.
4. That student has sent at least 3 student messages in the room with `created_at` up to and including the parent message. Other learners' messages and later messages do not count.

Every non-deleted, non-covered item of that student's active checklist then receives a `spontaneous_transfer` event through `apply_learning_event_v1`.

## Why the Threshold

Production review found premature consolidations in rooms `33eec215` and `94075618` (first consolidation) after only 1–2 learner messages at 0% covered; the tutor then kept correcting and teaching. Every genuine ending with open items came after 5 or more learner messages. Covered ratio does not separate the cases (genuine endings `5b78c5f4` and `dd8a8dcd` were at 0% covered), so no ratio condition is used.

## Known Caveats

- The threshold of 3 is a small-sample heuristic (2 premature examples), accepted by the user.
- A premature consolidation after 3 or more learner messages is still auto-covered.
- A fast learner with fewer than 3 messages is not auto-covered at a genuine ending.
- November 2026 sessions are not backfilled.

## Identify and Revert Forced Rows

Forced transitions are `private.learning_event_inbox` rows whose `dedupe_key` starts with `consolidation_auto_cover:` (`consolidation_auto_cover:<tutor_message_id>:<item_id>`). Their `linked_update_id` and `linked_evidence_id` identify the matching `checklist_updates` (`previous_status`/`previous_understanding` hold the pre-patch state) and `coverage_evidence` rows (evidence text `Closed by the tutor consolidation turn`). Exclude these events when measuring classifier coverage. To remove the patch, restore the function body without the auto-cover block; reverting existing rows requires a separate reviewed data migration.

## Dependency on Issue #130

Issue #130's migration `20261207072203_structured_learning_fields.sql` replaces `apply_learning_event_v1` and adds a trigger that rejects Covered without per-field evidence. Because this patch raises on writer errors, consolidation sends for structured items would fail after #130. #130's writer replacement must adapt to this patch (or this patch must be removed) before #130 is released.

## Artifacts

- SQL: `supabase/archived_migrations/20261207130000_consolidation_cover_min_dialogue.sql`, SHA-256 `b789ffdc21cec09063eb75c00cf0de9a831e0f70fcc97c511591e5a1c54ea5a7`. Aborts with `BASELINE_DRIFT` unless `send_reviewed_tutor_response` md5 is `8523743a515940639e127391cd05577b` and `apply_learning_event_v1` md5 is `be7a3e9d6d6d80772ff3c4fcb341f580`.
- Resulting `send_reviewed_tutor_response` md5: `0c4031465421a30733fae8ca0ec3854e`.
- Test: `supabase/tests/consolidation_auto_cover.sql` (rollback-only; explicit message timestamps).

## Local Validation

- Baseline `consolidation_cover_v2_baseline_20261207`: today's production export (`baseline.hK0Oqk9J`) plus the archived first patch. Touched-object parity identical to production and staging: functions `0b31a6e8…` (68), triggers `017bee8c…` (29), constraints `a3eb0b46…` (50), relation owner/ACL/RLS `9939446f…` (9).
- Red (live behavior): `ERROR: no-op cases must not change progress, open=2`; consolidation after the learner's 2nd message covered the targets (`v2-red.log`).
- Green: `NOTICE: consolidation_auto_cover: all assertions passed`; owner `postgres`, ACL unchanged, SECURITY DEFINER, `search_path=public, private` (`v2-green.log`).
- Reapplying the migration fails with `BASELINE_DRIFT` (`v2-drift.log`).

## Staging `ciubrzggdqesgvfkpolj`: verified

- Lease acquired for candidate `1dfc481d` (PR #135), released after checks. Precheck parity equal to baseline.
- Exact SQL applied via Management API at 2026-12-07T12:59:51Z. RPC md5 `0c4031465421a30733fae8ca0ec3854e`; owner, ACL, SECURITY DEFINER and search_path unchanged.
- Rolled-back test: no error (this channel surfaces assertion failures, confirmed by the first release's control). Fixture users remaining: 0.

## Production `zgbufaxooqxeabewktzd`: verified

- Integrated release commit `ef1fe1a2`; SQL byte-identical to the staged candidate. Lease acquired and released. Precheck parity equal to baseline.
- Exact SQL applied via Management API at 2026-12-07T13:00:20Z. Catalog identical to staging.
- Rolled-back test: no error. Fixture users remaining: 0.
- Evidence: `output/staging-release-min-dialogue-1dfc481d/` and `output/production-release-min-dialogue-ef1fe1a2/` in the release worktree (untracked).

## Status

Production verified. SQL archived unchanged at `supabase/archived_migrations/20261207130000_consolidation_cover_min_dialogue.sql`. Open items: issue #130 dependency and the caveats above.
