# Provenance review failure repairs

Intent: record the local fixes and verification for PR #150 audit1/audit3 feedback handling and owner export findings.

Date: 2026-12-12. Baseline commit: `7da3956d`. Branch: `fix/issue-148-tutoring-provenance`.

## Observable changes

- Reject and Dismiss await the feedback write. Failure keeps the suggestion and displays the existing page notice: “Could not save the rejection. Your draft has been kept. Try Reject or Dismiss again.” Retrying successfully clears the suggestion and notice.
- Both practices propagate failed feedback writes. Generate and Regenerate preserve the pending suggestion and use their existing page error path; retry can proceed after persistence recovers.
- Owner exports preserve ordinary history when the private provenance RPC fails. The warning is logged; JSON has `generation_provenance_status: "unavailable"` and `generation_provenance_error_code`; TXT has one explanatory status line. Errors without a code use `UNKNOWN_ERROR`. Successful reads, including a successful reload after failure, report `complete`. The status describes the read outcome rather than reconstructing missing historical provenance.

## Verification

Commands run from `tutor-system/`:

```sh
rtk proxy env CI=true OAI_MODEL=ci-test-model REACT_APP_SUPABASE_URL=http://127.0.0.1:54321 REACT_APP_SUPABASE_ANON_KEY=ci-placeholder npm run test:regression -- --runInBand src/contexts/__tests__/RoomContext.cyberbullying.test.tsx src/contexts/__tests__/RoomContext.roleBasedExport.test.tsx
rtk proxy env CI=true OAI_MODEL=ci-test-model REACT_APP_SUPABASE_URL=http://127.0.0.1:54321 REACT_APP_SUPABASE_ANON_KEY=ci-placeholder npm run test:regression -- --runInBand
rtk proxy env CI=true OAI_MODEL=ci-test-model REACT_APP_SUPABASE_URL=http://127.0.0.1:54321 REACT_APP_SUPABASE_ANON_KEY=ci-placeholder npx tsc --noEmit
```

| Check | Result | Local log |
| --- | --- | --- |
| Focused suites | 2 suites / 39 tests passed; exit 0 | `/private/tmp/issue148-fixes-focused.log` |
| Full regression | 172 suites passed, 1 failed, 6 skipped; 1,874 tests passed, 1 failed, 62 skipped; 1 snapshot passed; exit 1 | `/private/tmp/issue148-fixes-regression.log` |
| TypeScript | Exit 2; zero diagnostics in changed files | `/private/tmp/issue148-fixes-tsc.log` |

The regression failure is `promptfooSingleEvaluator.test.ts`, waiting for the temporary `qwen-port` file, matching the known failure identified in the repair request. The initial focused iteration had 31 passing and 8 failing tests: mounting the real page exposed a missing `supabase.removeChannel` mock during cleanup. Adding that test fixture method produced the focused pass above.

Eight new integration cases use the actual RoomPagePost, AISuggestionBox and RoomProvider with mocked service boundaries: Reject, Dismiss, Generate and Regenerate in each practice. They check retained draft/decision/character, visible failure notice, loading recovery, no replacement generation after the failed write, and successful retry. Three new export cases inspect downloaded JSON and TXT after successful reads, RPC errors with a code, and rejected RPC promises without a code; the failure cases also verify recovery on reload. These are local application tests with mocked provider/database boundaries.
