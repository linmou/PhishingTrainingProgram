# Issue #148: phishing tutoring provenance

Intent: record the local provenance contract, implementation scope and reproducible verification evidence.

Date: 2026-12-12. Branch: `fix/issue-148-tutoring-provenance`. Baseline: `bdea2080` (`origin/no_sign_up` at task start). Working directory: `PhishingTrainingProgram-worktrees/issue-148-tutoring-provenance/tutor-system`.

**Status: released and production-verified on 2026-12-12** (integrated release commit `2245e17c`, PR #150). See "Production release" at the end. The migration is archived at `supabase/archived_migrations/20261212100000_private_generation_provenance.sql`; earlier sections cite its pre-release path under `supabase/migrations/`.

## Behavior and artifacts

- `supabase/functions/ai-api/index.ts` adds `data.provenance_attempt` to plain-chat completions and provider/output error responses. Its request is the same object serialized for the provider, after normalization/defaults and server model selection. Output retains all parsed provider fields, or non-JSON response text. HTTP/network errors use the existing sanitized error code.
- `src/services/aiService.ts` collects one ordered list across initial drafts, format repairs and consolidation-gate redrafts. Invalid/truncated responses retain output and error. Failed generation returns collected provenance without creating a suggestion. The server-reported model is authoritative; arbitrary client room prompts have no reliable prompt version/source commit to add. Debug dummy output is explicitly identified with an empty attempt list.
- `src/contexts/RoomContext.tsx` keeps provenance with the draft and local export entry; accepted/modified sends pass it to `src/services/guardModeService.ts`, and rejected/ignored feedback passes it to the insert in `aiService.ts`. Both persistence adapters reject missing provenance. Phishing feedback failures propagate so the pending suggestion survives.
- Cyberbullying's generation operation, prompt, retry policy and provenance shape remain unchanged. The shared transport's completion fields remain available to existing callers. The plain-chat limits remain 30 messages, 50,000 content characters and 2,000 output tokens.
- Updated `docs/ai-suggestion-tracking.md` and `docs/aiService.md`. The initial Edge/client phase reused the existing field/RPC parameter. The private-storage follow-up below adds the migration required by NFR-3/AD-12.

## Verification

All provider and database responses in these tests are fixtures. No real LLM accuracy or deployed behavior was assessed. The initial npm invocation stopped before running tests because `OAI_MODEL` was unset; subsequent invocations use `qwen3.8-flash` from `.env.example`. No credential values were loaded for testing.

Final focused command (15 suites, **113 passed, 0 failed**):

```sh
rtk proxy env OAI_MODEL=qwen3.8-flash npm test -- --watchAll=false --runInBand --testPathPattern='(aiService\.(provenance|guardMode|edgeBoundary|requestOwnership|multiAgentRequired|authFallback|externalFailure|roomSourceOfTruth|feedbackInstruction)\.test|guardModeService\.test|RoomContext\.cyberbullying\.test|rawInstructionFlow\.integration\.test|promptComparisonRooms\.integration\.test|qwenPromptBrevity\.integration\.test|checklistOrdering\.regression\.test)'
```

Coverage evidence:

- `aiService.provenance.test.ts`: single draft retains exact Edge request/output, configured client model cannot replace provider model, non-2xx provider errors are retained, invalid/truncated output survives repair, a later failed attempt preserves earlier attempts, missing/incomplete provenance cannot yield a successful suggestion.
- `aiService.guardMode.test.ts`: one draft and three consolidation candidates retain complete requests/output and monotonically increasing ordinals; JSON repair records its error and the successful next attempt. Existing fallback/Guard behavior remains covered.
- `RoomContext.cyberbullying.test.tsx`: the phishing cases execute the real feedback/RPC adapters and assert accepted, modified, rejected and ignored persistence; missing provenance blocks writes; rejection failure preserves the draft. Existing cyberbullying review cases pass.
- The remaining changed tests update their provider/feedback fixtures for the required provenance contract while retaining their assertions on request ownership, history, prompt packaging, raw instructions and failed generation. Test fixture timestamps and module markers satisfy TypeScript in those touched files.

Required task regressions (3 suites, **55 passed, 0 failed**):

```sh
rtk proxy env OAI_MODEL=qwen3.8-flash npm run test:tasks
```

Results: task1/Supabase 12 passed; task2/database 22 passed; task3/AuthContext 21 passed.

Type check:

```sh
rtk npx tsc --noEmit
```

Exit 2 from repository-wide errors; **zero diagnostics in changed files**. Unrelated diagnostics are outside this change's scope. `rtk git diff --check` passes. This is a TypeScript change; Python/mypy is not applicable.

`supabase/functions/ai-api/index.test.ts` adds normalization/defaults, exact sent payload, raw truncated output and malformed envelope coverage, and extends HTTP/network failure assertions. **Deno tests were not run at this point (no system Deno). They were later run: 25 passed, 0 failed (see Release control).** There is no existing Jest import/harness for the ai-api handler; Jest covers the client boundary and persistence adapters instead.

Local execution logs: `/private/tmp/issue-148-final-focused.log`, `/private/tmp/issue-148-tasks.log`, `/private/tmp/issue-148-tsc.log`. Intermediate fixture failures were resolved: missing provenance in old Edge mocks and assessment-enabled settings in the new phishing room fixture. Final counts above supersede those runs.

## Example retained by the single-draft test

This is the full object asserted by `aiService.provenance.test.ts`, with its fixture variables expanded:

```json
{
  "model": "provider-model",
  "attempts": [{
    "ordinal": 1,
    "request": {
      "model": "provider-model",
      "messages": [
        { "role": "system", "content": "Be concise." },
        { "role": "user", "content": "Check this link." }
      ],
      "temperature": 0.3,
      "max_tokens": 600,
      "response_format": { "type": "json_object" },
      "enable_thinking": false
    },
    "output": {
      "choices": [{
        "finish_reason": "stop",
        "message": {
          "content": "{\"reason\":\"fixture\",\"decision\":{\"guard_mode\":false,\"instruction\":\"scaffolding\"},\"response\":\"Check the sender.\"}"
        }
      }]
    }
  }]
}
```

## Delivery limitations

The updated client needs the updated Edge response before it can offer phishing suggestions. Historical null provenance cannot be reconstructed. Raw requests duplicate conversation context and increase stored payload size with each retry. Browser-to-Edge transport loss cannot provide an exact server request; failed-only generations have no suggestion row. The original Edge/client verification is recorded below; private-storage verification has its own status in the final section.

Release dependencies: the Edge function adds `provenance_attempt`, which the client requires. The owner reload/export now also depends on `20261212100000_private_generation_provenance.sql`. A future authorized release must apply and verify the database migration and updated Edge response before the frontend rollout.

## Orchestrator verification (2026-12-12)

The implementing sandbox could not commit; the orchestrator committed from this worktree. `RoomContext.transferModes.test.tsx` was missing from the focused run and failed 2 tests because its Edge mock lacked `provenance_attempt`; the mock was updated to return it. Comparison over `src/contexts/__tests__/RoomContext*` and `src/services/__tests__` (`CI=true OAI_MODEL=qwen3.8-flash npx react-scripts test --watchAll=false ...`): baseline `bdea2080` 6 failed / 869 passed; candidate 6 failed / 884 passed; the failing test set is identical (pre-existing environment-dependent suites). `npx tsc --noEmit`: zero diagnostics in changed files.

## Staging release (2026-12-12)

- Lease: `scripts/staging-coordination.js acquire` (run `issue148-1797064312`), held through acceptance, then released; no `verification-locks` tag remains.
- Edge: `ai-api` from commit `576e37e9` (`index.ts` sha256 `30d1b814…48f09`) deployed with `supabase functions deploy ai-api --project-ref ciubrzggdqesgvfkpolj --no-verify-jwt --use-api`. Staging moved from v10 to v11 (ezbr `2568753a…cc00`), `verify_jwt=false` unchanged. Before deploy, staging and production both ran ezbr `746a8003…8c67`.
- API check: plain chat returned HTTP 200 with `data.provenance_attempt.request` keys `enable_thinking, max_tokens, messages, model(qwen3.8-flash), response_format, temperature` and the full provider `output` (`choices, created, id, model, object, usage`). A `max_tokens: 1` call returned the truncated raw output as well.
- Browser journey: `npm run test:e2e:staging -- --workflow=tutor-response` (app on port 3148 from this worktree, `OAI_MODEL=qwen3.8-flash`) **passed**. The workflow now asserts that the feedback row has `generation_provenance` attempts matching every `ai-api` `provenance_attempt.request`. Observed: `tutor_action=accepted`, model `qwen3.8-flash`, 1 attempt (ordinal 1, no error). Fixture room `3630671f-…` cleanup passed. Evidence: `tmp/browser_demo_runs/staging-template-20261212083649-ccc65cb0/`.
- Edited suggestions use the same `send_reviewed_tutor_response` RPC as accepted ones. Rejected and ignored suggestions use the direct `ai_suggestion_feedback` insert that cyberbullying already uses live with `generation_provenance`. Both paths are covered by the Jest persistence tests above.

## Changed file inventory

Paths relative to `tutor-system/`:

```text
docs/ai-suggestion-tracking.md
docs/aiService.md
docs/doc_update_record/documentation_update_record_v2026_12_12_phishing_provenance.md
src/contexts/RoomContext.tsx
src/contexts/__tests__/RoomContext.cyberbullying.test.tsx
src/contexts/__tests__/RoomContext.transferModes.test.tsx
scripts/browser-e2e/workflows/tutor-response.js
src/services/aiService.ts
src/services/guardModeService.ts
src/services/__tests__/aiService.authFallback.test.ts
src/services/__tests__/aiService.edgeBoundary.test.ts
src/services/__tests__/aiService.feedbackInstruction.test.ts
src/services/__tests__/aiService.guardMode.test.ts
src/services/__tests__/aiService.multiAgentRequired.test.ts
src/services/__tests__/aiService.provenance.test.ts
src/services/__tests__/aiService.requestOwnership.test.ts
src/services/__tests__/checklistOrdering.regression.test.ts
src/services/__tests__/guardModeService.test.ts
src/services/__tests__/promptComparisonRooms.integration.test.ts
src/services/__tests__/qwenPromptBrevity.integration.test.ts
src/services/__tests__/rawInstructionFlow.integration.test.ts
supabase/functions/ai-api/index.test.ts
supabase/functions/ai-api/index.ts
```

## Private storage (NFR-3/AD-12)

Date: 2026-12-12. Implementation baseline: `5fea60cb`. Endpoint: local implementation and verification. SQL status: **local Red/Green passed on a fresh production baseline** (see "Fresh-baseline SQL validation" below; the earlier Codex sandbox block is superseded). This implements the storage part of G-43. Hosted staging/production acceptance is pending.

The owner supplied production facts: 73 non-null public payloads, all cyberbullying; feedback has the statement `practice_write_gate` and row `validate_character_review` triggers; room deletion cascades feedback; anon/authenticated lack private-schema USAGE. These facts were used as supplied. The checked-in `20261021010000_cyberbullying_browser_draft.sql` definition checks provenance's object type inside `validate_character_review`; it must see the submitted value before it is cleared.

Migration objects in `supabase/migrations/20261212100000_private_generation_provenance.sql`:

- `private.ai_generation_provenance`: feedback UUID primary key, deferred feedback FK with `ON DELETE CASCADE`, room FK with `ON DELETE CASCADE`, non-null JSON object containing an `attempts` array, and creation timestamp. `ai_generation_provenance_room_id_idx` supports owner reads and room cascades. Public/anon/authenticated table privileges are explicitly revoked.
- `private.move_ai_generation_provenance()`: SECURITY DEFINER with a fixed `pg_catalog` search path and qualified table names. Non-null insert/update payloads are upserted privately, then removed from `NEW`. A null transport value preserves existing private evidence; updates preserve its original timestamp.
- `zz_move_ai_generation_provenance`: BEFORE INSERT OR UPDATE OF generation_provenance, ordered after `validate_character_review`. The statement write gate still precedes both row triggers. The reviewed-send RPC and direct rejected/ignored insert share this mechanism.
- `ai_suggestion_feedback_provenance_private`: validated CHECK requiring the public transport column to remain NULL, plus a column comment explaining the transport behavior. Backfill first copies every existing non-null payload and timestamp, then clears the public column in the same transaction.
- `public.get_room_generation_provenance_v1(uuid,uuid)`: SECURITY DEFINER owner read, returning feedback ID, payload and timestamp. It checks room ownership and active tutor role using the cooperative actor-ID convention; failures raise `FORBIDDEN`. EXECUTE is granted to anon/authenticated/service_role and revoked from PUBLIC. PostgREST schema reload notification is included.

The migration runs with the practice gate open: it drains feedback writers with an exclusive lock (5-second lock timeout) and leaves the gate and contract version unchanged. The orchestrator removed Codex's closed-gate precondition, because the client contract is unchanged and the precondition would have forced a practice outage. It does not duplicate `send_reviewed_tutor_response` or character validation. Invalid historical payloads abort the transaction instead of rewriting evidence.

Changed files for this follow-up:

| File (relative to `tutor-system/`) | Purpose |
| --- | --- |
| `supabase/migrations/20261212100000_private_generation_provenance.sql` | Private storage, backfill, trigger, public NULL constraint and owner read RPC |
| `supabase/tests/private_generation_provenance.sql` | Local Red/Green SQL behavior and permission assertions |
| `src/contexts/useRoomMembership.ts` | One owner RPC per history load, joined by feedback ID; missing/failed private reads retain ordinary history |
| `src/contexts/__tests__/roomOwnershipHooks.test.tsx` | Both practices, ID-based merge/order, historical nulls, non-owner roles, empty/error/rejected RPCs |
| `src/__tests__/ai_suggestion_tracking.bdd.test.tsx` | Public rows contain NULL; private RPC restores accepted/rejected provenance through rejoin and JSON export |
| `scripts/browser-e2e/workflows/tutor-response.js` | Existing journey checks public NULL and owner-RPC attempts against Edge requests |
| `docs/ai-suggestion-tracking.md` and this record | Storage/read contract and verification evidence |

### Fresh-baseline SQL validation (orchestrator, 2026-12-12)

- **Snapshot:** `export_validation_baseline.sh` from production `zgbufaxooqxeabewktzd` at 2026-12-12T09:22Z, saved to `~/.transfer-assessment-pg17/runs/baseline.sk85tT0N` (`SHA256SUMS` OK). Roles are unchanged against the previous export, apart from pg_dump `\restrict` tokens.
- **Baseline database:** `issue148_baseline_20261212` on the validation cluster (port 55433). It was created from template0 with owner `postgres`, UTF8 and ICU en-US / en_US.UTF-8; database ACL `{=Tc/postgres,postgres=CTc/postgres,dashboard_user=CTc/postgres}` and `app.settings.jwt_exp=3600` match production.
- **Dependencies:** the `auth` and `extensions` schemas (copied from the earlier baseline), plus `pgcrypto` 1.3 and `uuid-ossp` 1.1, all matching production versions. Restore: `pg_restore --clean --if-exists --exit-on-error --single-transaction`, exit 0. There are 385 feedback rows, 73 of them with provenance, which equals production.
- **Parity:** md5 fingerprints match between production (MCP) and local for:
  - `send_reviewed_tutor_response`, `validate_character_review` and `check_practice_write_gate`
  - both feedback triggers, the feedback policy, ACL/RLS, constraints and columns of `ai_suggestion_feedback`, `rooms` and `users`
  - the `private` schema ACL and the gate row
  - 0 malformed historical payloads.

  Default ACLs grant the same privileges; only the aclitem order differs. PostgreSQL is 17.4 in production against a local 17 cluster.
- **Red:** `disposable-database.js --template issue148_baseline_20261212 -- psql -U postgres -f tutor-system/supabase/tests/private_generation_provenance.sql` → exit 3, `Expected private provenance storage (Red before migration)`.
- **Green:** the same command with `-v migration_file=...20261212100000_private_generation_provenance.sql` → exit 0. Both PASS notices were printed: backfill/validation/contract, and both practices, four review actions, private reads, updates, invalid payload rollback, character validation, write gate and cascades.
- **Open-gate application (the production state):** a fresh clone with the gate open (`closed=f`, `cyberbullying-v2`), migration applied as `postgres` → exit 0. Results: 73 private rows, 0 public non-null, anon has no SELECT on the private table and no EXECUTE on the trigger function, anon can EXECUTE the owner RPC, and the gate is unchanged. The disposable clones were cleaned by the helper.
- **Hashes:** migration sha256 `c23773a8…cdc218`; test sha256 `8c25d53c…6e87`.

### SQL execution blocker and resumption (superseded by the section above)

The local cluster probe exited **2**:

```sh
rtk proxy /opt/homebrew/opt/postgresql@17/bin/psql \
  -h /Users/admin/.transfer-assessment-pg17/migration-validation/socket \
  -p 55433 -U local_bootstrap -d postgres -X -v ON_ERROR_STOP=1 \
  -c 'SELECT datname FROM pg_database WHERE NOT datistemplate;'
```

Observed error: `connection to server on socket ".../migration-validation/socket/.s.PGSQL.55433" failed: Operation not permitted`. Log: `/private/tmp/issue148-private-sql-connection.log`. The sandbox cannot reach the Unix socket, so it could not enumerate/verify a baseline or allocate scenario databases. **Neither SQL Red nor Green ran; there is no claimed SQL pass, migration execution, or database cleanup.**

Resumption owner: repository owner/operator with local socket access. From the worktree root, set `PTP_VERIFIED_BASELINE` to the existing verified pre-migration database name, and confirm that `postgres` is the source-equivalent migration executor in that baseline. These commands use separate owned clones and preserve helper allocation/parity/cleanup metadata:

```sh
export PTP_VERIFIED_BASELINE='<verified pre-migration database name>'
export PG_VALIDATION_PSQL=/opt/homebrew/opt/postgresql@17/bin/psql
export PG_VALIDATION_RUN_ROOT=/private/tmp/issue148-private-sql-runs

# Red: expected exit 3 with "Expected private provenance storage (Red before migration)".
rtk proxy node scripts/database/disposable-database.js \
  --template "$PTP_VERIFIED_BASELINE" -- \
  /opt/homebrew/opt/postgresql@17/bin/psql -U postgres -X -v ON_ERROR_STOP=1 \
  -f tutor-system/supabase/tests/private_generation_provenance.sql \
  > /private/tmp/issue148-private-sql-red.log 2>&1

# Green: seeds both practices, snapshots all historical payloads, closes the gate,
# applies the migration using its own transaction, then runs the same assertions.
rtk proxy node scripts/database/disposable-database.js \
  --template "$PTP_VERIFIED_BASELINE" -- \
  /opt/homebrew/opt/postgresql@17/bin/psql -U postgres -X -v ON_ERROR_STOP=1 \
  -v migration_file=tutor-system/supabase/migrations/20261212100000_private_generation_provenance.sql \
  -f tutor-system/supabase/tests/private_generation_provenance.sql \
  > /private/tmp/issue148-private-sql-green.log 2>&1
```

Expected Green coverage: exact historical and controlled backfill; both practices and all four actions as anon; public/RETURNING NULL and private payload preservation; intercepted and rejected updates; null updates retaining evidence; owner reads and forbidden non-owner/null/missing-room reads; anon/authenticated private SELECT denial; invalid payload rollback; character validation ordering; closed/stale write-gate rejection; deferred FK validation; feedback deletion and anon room deletion cascades. Fixture setup/backfill uses only synthetic inputs plus baseline comparisons. Disposable helper cleanup removes its own clone after either outcome.

### Local application checks

All Jest database/provider responses are fixtures. SQL integration ran locally (fresh-baseline section). The private-storage browser journey has not yet run on staging. Use these environment values from `tutor-system/` for each npm command:

```sh
export CI=true OAI_MODEL=ci-test-model
export REACT_APP_SUPABASE_URL=http://127.0.0.1:54321
export REACT_APP_SUPABASE_ANON_KEY=ci-placeholder
rtk proxy npm run test:regression -- --runInBand --testPathPattern='(roomOwnershipHooks|RoomContext.cyberbullying|RoomContext.transferModes|RoomContext.roleBasedExport|roomExportBuilder|aiService.provenance|guardModeService|ai_suggestion_tracking.bdd)\.test'
rtk proxy npm run test:tasks
rtk proxy npm run test:regression -- --runInBand
rtk proxy npx tsc --noEmit
```

Final results:

| Check | Result | Evidence |
| --- | --- | --- |
| Focused Jest | **8 suites, 111 tests passed**, exit 0 | `/private/tmp/issue148-private-focused-verified.log` |
| `npm run test:tasks` | **3 suites, 55 tests passed** (12 + 22 + 21), exit 0 | `/private/tmp/issue148-private-tasks.log` |
| Full regression | **172 suites passed, 1 failed, 6 skipped; 1,863 tests passed, 1 failed, 62 skipped; 1 snapshot passed**, exit 1 | `/private/tmp/issue148-private-regression-final.log` |
| TypeScript | Exit 2 from repository-wide errors; **zero diagnostics in the changed TypeScript files** | `/private/tmp/issue148-private-tsc-final.log` |
| Browser script syntax | `rtk proxy node --check tutor-system/scripts/browser-e2e/workflows/tutor-response.js`, exit 0 | Syntax only; browser behavior unverified |
| Whitespace | `rtk git diff --check`, exit 0 | Local diff |

The only remaining regression failure is the known `promptfooSingleEvaluator.test.ts` timeout waiting for the temporary `qwen-port` file. The initial full run also exposed the old BDD reload fixture reading public provenance; it was corrected to model the trigger/private RPC. That BDD suite now passes, including accepted/rejected persistence through unmount, rejoin and JSON export. Initial run evidence remains in `/private/tmp/issue148-private-regression.log`; the intermediate privacy-fixture assertion failure is in `/private/tmp/issue148-private-focused-final.log`. No Python files changed, so mypy is not applicable.

SHA-256 of the Codex candidate (superseded): migration `e24b3f3c…86baf` (before the orchestrator removed the closed-gate precondition). The validated migration is `c23773a8…cdc218`; the SQL assertions are `8c25d53c…6e87`. Hashes are recorded in the fresh-baseline section and must match the artifacts applied to staging and production.

### Staging release of private storage (2026-12-12)

- **Lease:** taken for candidate `c4a24586`, then released and taken again for `c983a8aa`. The runner refuses a lease for a different commit, and `tutor-system/supabase` is identical between the two commits. It was held through acceptance and then released; no `verification-locks` tag remains.
- **Preconditions:** the parity fingerprint on staging (Management API) matches production/local for the trigger functions, triggers, policy, constraints, ACLs, private schema and gate. The `rooms` columns and default ACLs differ only in hash ordering: their line-by-line comparison is identical.
- **SQL:** migration sha256 `c23773a8…cdc218` applied via the Management API `database/query` at 2026-12-12T11:06:58Z, HTTP 201. Verified: 10 private rows (backfill), 0 public non-null, CHECK present, triggers `practice_write_gate, validate_character_review, zz_move_ai_generation_provenance`, anon has no SELECT on the private table and no EXECUTE on the trigger function, anon can EXECUTE the owner RPC, gate `false cyberbullying-v2` unchanged.
- **Edge:** `ai-api` v11 (deployed earlier from `576e37e9`) has source sha256 `30d1b814…48f09`, identical to `c983a8aa`; no redeploy was needed.
- **Journeys** (local app from this worktree at `c983a8aa`, port 3148, against staging):
  - `tutor-response` **pass**: accepted suggestion, public `generation_provenance` NULL, owner RPC returns 1 attempt matching the `ai-api` request. Evidence: `tmp/browser_demo_runs/staging-template-20261212111104-0d1a5745`.
  - `cyberbullying`: it first **failed** at "Timed out waiting for canonical learner checklist" on both this branch and unmodified `no_sign_up` (`cb19751d`, app on port 3149; evidence `...111123-0936c58c` and `...111256-12fe154d`). The workflow opened the learner page without the explicit "Join as learner" step that direct links now require. After adding that step plus #148 assertions (all reviews public NULL; owner RPC has attempts for each review), it **passed**. Evidence: `...111404-52a73729`, workflow sha256 `e1ea0fb4…5e4e`.
  - Fixture cleanup passed for every run.

### Release control (review finding c6)

Render deploys `no_sign_up` automatically, and the new client requires the new `ai-api` (`provenance_attempt`) and the owner RPC. Build timing is not a control, so production follows this order:
1. Suspend Render auto-deploy for `srv-d1pjtjnfte5s73ce0opg`.
2. Merge PR #150.
3. Apply the migration to production and verify it.
4. Deploy production `ai-api` from the merged commit.
5. Trigger the Render deploy of the merged commit and verify the production journey.
6. Re-enable auto-deploy.

SQL and Edge are both compatible with the old client: the trigger moves the provenance it submits, and the new response field is additive. Their only effect on the old client is OQ-24: its owner export lacks provenance until reload.

The Deno `ai-api` suite was later run with the code-smell monitor's pinned Deno 2.9.6 (`deno test --allow-env --allow-net supabase/functions/ai-api/`): **25 passed, 0 failed**.

### Risks and remaining acceptance

- Trigger ordering is deliberate: `validate_character_review` sees raw provenance, then `zz_move_ai_generation_provenance` clears it before constraints/storage. SQL assertions exercise invalid cyberbullying character and provenance input. Future trigger renames or later payload-mutating triggers require review; the public NULL CHECK remains a storage backstop.
- Raw request/output size grows with retries. Private placement does not reduce storage, response size or serialization cost; the owner RPC returns all room payloads in one request. Large-room RPC response limits remain an acceptance risk.
- The practice write gate remains the shared write boundary. The migration does not change the gate or bump the contract. Gate/contract assertions passed in Green, and the open-gate application passed under `postgres` (see the fresh-baseline section).
- Identity remains cooperative: knowing another tutor's ID is outside the stronger authenticated-identity guarantees. The owner RPC follows NFR-4/R9 rather than introducing a different identity model.
- User-supplied production row counts do not prove that every historical payload meets the new shape constraint. Baseline comparison and real SQL Red/Green are required before accepting the migration. A malformed historical value or a lock timeout aborts it atomically.
- Owner reload depends on the new RPC. With that RPC absent or unavailable, normal feedback history loads without provenance and logs a warning. Existing client writes continue through the transport field; public reads return NULL after migration.

## Review gates (2026-12-12)

Multi-reviewer audits (3 Codex reviewers, `gpt-6-astra`) are in the git-ignored `audits/` folder:
- **Phase `review`:** c1 and c2 converged on pass.
- **Phase `rereview`:**
  - c3 and c5 converged on pass in iteration 1, and c4 and c7 in iteration 3.
  - Fixes in between: Reject/Dismiss error handling, the cyberbullying draft kept on failure, the export provenance status including empty SDK error codes, and epic OQ-24 wording.
  - The phase gate rejected this phase as a whole: c6 and c7 had converged without passing in iteration 1, and the gate counts such criteria as settled, so re-reviewing them in iterations 2–3 was out of scope.
- **Phase `release_gate`:** r1 (no credentials; atomic open-gate migration), r2 (old-client compatibility within OQ-24) and r3 (release control, staging, CI) were unanimous pass. `validate_audit_transition.py advance_phase release_gate → production` was accepted.

## Production release (2026-12-12)

1. **Render hold:** auto-deploy for `srv-d1pjtjnfte5s73ce0opg` set to `no` via the Render API. The live frontend stayed on `cb19751d`.
2. **Merge:** PR #150 merged as `2245e17c`; `git diff 2245e17c cade9de2` is empty (CI-green head). Render did not deploy.
3. **SQL preconditions:** the parity fingerprint on production was rechecked: 73 provenance rows, 0 malformed, private table absent. The `rooms` columns and default-ACL hashes equal the production/staging values already compared line by line.
4. **SQL:** migration sha256 `c23773a8…cdc218` applied via the Management API at 2026-12-12T11:35:56Z, HTTP 201. Verified: 73 private rows, 0 public non-null, CHECK present, trigger order `practice_write_gate, validate_character_review, zz_move_ai_generation_provenance`, anon has no SELECT on the private table and no EXECUTE on the trigger function, anon can EXECUTE the owner RPC, gate `false cyberbullying-v2` unchanged.
5. **Edge:** `ai-api` deployed from `2245e17c` (`index.ts` sha256 `30d1b814…`). Production moved to v10, ezbr `2568753a…cc00`, identical to the staging-tested bundle; `verify_jwt=false` is unchanged. A live call returned `provenance_attempt.request` without any authorization data.
6. **Frontend:** Render deploy `dep-dcej3i6q1p3s73eo28k0` of `2245e17c` went live (bundle `main.9dac6c28.js`).
7. **Production journeys** (local app from `2245e17c`, against production):
   - `tutor-response` **pass**: accepted, public NULL, owner RPC returned 1 attempt (`qwen3.8-flash`) matching the `ai-api` request. Evidence: `tmp/browser_demo_runs/production-template-20261212113830-437244a9`.
   - `cyberbullying` **pass** (all reviews public NULL with private attempts). Evidence: `...113847-b48e1d25`.
   - Fixture cleanup passed for both.
8. **Post-cleanup state:** 73 private rows, 0 public non-null, 0 orphan private rows, 0 feedback rows left in the fixture rooms.
9. **Render auto-deploy** set back to `yes` (trigger `commit`).

The migration is archived; `tutor-system/supabase/migrations/` is empty. Issue #148 is closed after this record merges.
