# Issue #148: phishing tutoring provenance

Intent: record the local provenance contract, implementation scope and reproducible verification evidence.

Date: 2026-12-12. Branch: `fix/issue-148-tutoring-provenance`. Baseline: `bdea2080` (`origin/no_sign_up` at task start). Working directory: `PhishingTrainingProgram-worktrees/issue-148-tutoring-provenance/tutor-system`.

## Behavior and artifacts

- `supabase/functions/ai-api/index.ts` adds `data.provenance_attempt` to plain-chat completions and provider/output error responses. Its request is the same object serialized for the provider, after normalization/defaults and server model selection. Output retains all parsed provider fields, or non-JSON response text. HTTP/network errors use the existing sanitized error code.
- `src/services/aiService.ts` collects one ordered list across initial drafts, format repairs and consolidation-gate redrafts. Invalid/truncated responses retain output and error. Failed generation returns collected provenance without creating a suggestion. The server-reported model is authoritative; arbitrary client room prompts have no reliable prompt version/source commit to add. Debug dummy output is explicitly identified with an empty attempt list.
- `src/contexts/RoomContext.tsx` keeps provenance with the draft and local export entry; accepted/modified sends pass it to `src/services/guardModeService.ts`, and rejected/ignored feedback passes it to the insert in `aiService.ts`. Both persistence adapters reject missing provenance. Phishing feedback failures propagate so the pending suggestion survives.
- Cyberbullying's generation operation, prompt, retry policy and provenance shape remain unchanged. The shared transport's completion fields remain available to existing callers. The plain-chat limits remain 30 messages, 50,000 content characters and 2,000 output tokens.
- Updated `docs/ai-suggestion-tracking.md` and `docs/aiService.md`. No migration artifact is required for the existing `generation_provenance` field/RPC parameter described in the issue.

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

`supabase/functions/ai-api/index.test.ts` adds normalization/defaults, exact sent payload, raw truncated output and malformed envelope coverage, and extends HTTP/network failure assertions. **Deno tests were not run: Deno is not installed.** There is no existing Jest import/harness for the ai-api handler; Jest covers the client boundary and persistence adapters instead.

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

This is local implementation and verification. The updated client needs the updated Edge response before it can offer phishing suggestions. Historical null provenance cannot be reconstructed. Raw requests duplicate conversation context and increase feedback row size with each retry. Browser-to-Edge transport loss cannot provide an exact server request; failed-only generations have no suggestion row. Hosted acceptance and the Deno handler suite remain unverified.

Release order: the Edge function is backward compatible with the current client (it only adds `provenance_attempt`), but the new client requires it. Production `ai-api` must be deployed immediately after the merge into `no_sign_up`, before Render's automatic frontend build finishes.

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
