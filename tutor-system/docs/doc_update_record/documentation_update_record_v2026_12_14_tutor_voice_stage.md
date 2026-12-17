# Tutor voice-stage implementation and verification

Intent: record the local implementation, exact validation scope, and remaining verification limits for the compulsory tutor voice call.

Updated: 2026-12-14. Branch: `feat/tutor-voice-stage`. Owner-decision revision baseline: `c3cca52e8f9fc71bc63646b994ad0475cb55eb86`; revision is the working-tree diff. Original implementation baseline: `2fdc73633422119fd5112f073b61f3b98fe2f9ad`.

## Result

`TutorSuggestionService.generateSuggestion` voices the final decision after the wrap-up gate, including its scripted and exhausted-regeneration continuations. The pure message builder selects Guard first, then Peer for role `low`, otherwise Adult. It sends `{ draft, guard_mode, instruction, recent_tutor_replies }`; only `suggested_response` changes in the decision object. Recent replies come from the same `AIContextMessage[]` used by the decision call: filter `role === 'assistant'` with non-whitespace content, take the last two in conversation order (oldest first), and preserve each content string exactly. Empty history or no qualifying replies produces `[]`. `simplifiedAIContext.ts` maps persisted tutor messages to assistant messages; their existing prefixes and formatting are preserved.

The voice call uses the existing `ai-api` provider route and JSON response mode, with temperature 0.8. Decision calls use temperature 0.3; both use `max_tokens: 600` and `enable_thinking: false`. Its parser accepts exactly one non-empty `response` string. Format failures get the existing two-attempt limit with an appended voice-format repair instruction. Provider/network failures use the existing unsuccessful suggestion result. Provenance preserves exact provider request/output/error records with continuous ordinals and decision/voice stage labels. The HTML report exposes these labels.

The full prompt is maintained in [tutorVoicePrompt.ts](../../src/services/prompts/tutorVoicePrompt.ts). Behavior requirements are T05, T05.1, G03, T07 and T08; the [response contract](../ai-behaviors/tutor-response-contract.md#voice-stage) records the runtime mapping and serialization.

## Files changed in this implementation

- `src/services/prompts/tutorVoicePrompt.ts` (new): message builder, voice instructions and parser.
- `src/services/aiService.ts`: voice orchestration and staged attempts.
- `src/contexts/roomHtmlReport.ts`: stage display and neutral attempt count.
- `src/services/__tests__/aiService.voiceStage.test.ts` (new).
- `src/services/__tests__/tutorVoicePrompt.test.ts` (new).
- Existing service suites: `aiService.authFallback.test.ts`, `aiService.edgeBoundary.test.ts`, `aiService.guardMode.test.ts`, `aiService.multiAgentRequired.test.ts`, `aiService.provenance.test.ts`, `aiService.requestOwnership.test.ts`, `checklistOrdering.regression.test.ts`, `promptComparisonRooms.integration.test.ts`, `qwenPromptBrevity.integration.test.ts`.
- Existing workflow suites: `src/__tests__/ai_assistant.bdd.test.tsx`, `src/__tests__/ai_openai_integration.bdd.test.ts`, `src/__tests__/ai_suggestion_tracking.bdd.test.tsx`, `src/contexts/__tests__/RoomContext.transferModes.test.tsx`, `src/contexts/__tests__/roomHtmlReport.test.ts`.
- `docs/ai-behaviors/tutor-response-contract.md` and this record.

## Owner-decision revision: 2026-12-14 decisions 6–9

Changed factors: the voice payload uses two recent tutor replies as its dialogue context; voice temperature is 0.8; the system prompt combines the common policy, the owner's verbatim VARIATION text, and exactly one Guard/Peer/Adult paragraph. Peer and Adult use the owner's verbatim replacement text. The common policy's content-handling sentence now refers to the draft and recent replies. VARIATION permits shortening or merging acknowledgment while retaining what the draft credits (T05.1).

Revision files: `src/services/prompts/tutorVoicePrompt.ts`, `src/services/aiService.ts`, `src/services/__tests__/tutorVoicePrompt.test.ts`, `src/services/__tests__/aiService.voiceStage.test.ts`, `src/services/__tests__/aiService.edgeBoundary.test.ts`, and this record. The response contract's existing Input and Consumers rows match the implementation.

Commands ran from `tutor-system/`:

```sh
rtk proxy npx tsc --noEmit -p .
rtk proxy node /private/tmp/tutor-voice-revision-typecheck.cjs
rtk proxy env OAI_MODEL=qwen3.8-flash CI=true npm test -- --watchAll=false src/services src/__tests__ src/contexts --silent
```

TypeScript exits 2: **427 diagnostics, compared with 427 at HEAD; zero added diagnostics**. The comparison compiler host overlays the five changed TypeScript files with their HEAD contents in memory, using the same installed dependencies and tsconfig. Logs: `/private/tmp/tutor-voice-revision-tsc-final.log`, `/private/tmp/tutor-voice-revision-typecheck-final.json`; comparison script: `/private/tmp/tutor-voice-revision-typecheck.cjs`.

Final Jest result: **128 suites passed, 1 failed, 4 skipped; 1,463 tests passed, 1 failed, 28 skipped; 1 snapshot passed** (1,492 tests total). All three changed test suites pass. The separate environment failure is `promptfooSingleEvaluator.test.ts`, which times out awaiting its child HTTP server's port file. A direct listener probe with `server.listen(0, '127.0.0.1')` reports `EPERM: listen EPERM: operation not permitted 127.0.0.1`. Logs: `/private/tmp/tutor-voice-revision-jest-final.log`, `/private/tmp/tutor-voice-revision-loopback.log`. That test remains unverified in an environment allowing local ports.

The first revision run passed 127 suites and 1,462 tests, with two failures: the same port restriction and an old boundary assertion expecting temperature 0.3 for every call. The latter now checks decision/repair/voice temperatures `[0.3, 0.3, 0.8]`; final verification above passes it. First-run log: `/private/tmp/tutor-voice-revision-jest.log`.

Deterministic integration verifies exact payload keys; empty conversation, absent assistant replies, blank-only replies, one reply, and interleaved roles with more than two replies; whitespace filtering while retaining selected strings exactly; voice temperature 0.8 on initial and repaired calls; decision temperature 0.3 on initial and repaired calls; Guard precedence; and existing parser, retry, failure and provenance paths. Provider responses are mocked; real-model voice quality and meaning preservation remain unverified.

## Original implementation validation (before decisions 6–9 revision)

All commands below ran from `tutor-system/`. Provider responses are mocked. Node version: `v25.9.0`. RTK wraps commands as required by workspace instructions. `OAI_MODEL=qwen3.8-flash` comes from `.env.example` and supplies the repository test wrapper's required model setting.

Requested direct commands:

```sh
rtk npx tsc --noEmit -p .
CI=true rtk npx jest src/services/__tests__/tutorVoicePrompt.test.ts src/services/__tests__/aiService.voiceStage.test.ts --runInBand
CI=true rtk npx jest src/services src/__tests__
```

TypeScript exits 2 with 427 diagnostics in 33 files. A compiler-host comparison against HEAD, restoring tracked source in memory and omitting the three added source/test files for the baseline, reports **428 baseline diagnostics, 427 current diagnostics, zero added diagnostics**. The existing missing message timestamp in `ai_openai_integration.bdd.test.ts` was fixed while updating its provider fixture. Comparison command: `rtk node /private/tmp/tutor-voice-typecheck-baseline.cjs`. Evidence: `/tmp/tutor-voice-tsc-final.log`, `/tmp/tutor-voice-typecheck-comparison.json`.

Both direct Jest commands exit 127 (`sh: jest: command not found`), so zero tests execute through that entry point. Jest is installed under `react-scripts/node_modules`; the repository CRA runner executes it with the project's TypeScript/DOM setup.

Final affected-suite command:

```sh
OAI_MODEL=qwen3.8-flash CI=true rtk npm test -- --watchAll=false --runInBand src/services/__tests__/aiService src/services/__tests__/tutorVoicePrompt.test.ts src/services/__tests__/checklistOrdering.regression.test.ts src/services/__tests__/promptComparisonRooms.integration.test.ts src/services/__tests__/qwenPromptBrevity.integration.test.ts src/__tests__/ai_assistant.bdd.test.tsx src/__tests__/ai_openai_integration.bdd.test.ts src/__tests__/ai_suggestion_tracking.bdd.test.tsx src/contexts/__tests__/roomHtmlReport.test.ts src/contexts/__tests__/RoomContext.transferModes.test.tsx --silent
```

**22 suites passed; 231 tests passed; zero failed or skipped.** Evidence: `/tmp/tutor-voice-focused-final.log`.

Final regression command:

```sh
OAI_MODEL=qwen3.8-flash CI=true rtk npm test -- --watchAll=false --runInBand src/services src/__tests__ --silent
```

**102 suites passed, 1 failed, 3 skipped; 1,049 tests passed, 1 failed, 27 skipped (1,077 total).** Evidence: `/tmp/tutor-voice-regression-final.log`. The only failing test is `promptfooSingleEvaluator.test.ts`, which times out waiting for its child HTTP server's port file. A direct loopback-listener probe fails with `EPERM: listen EPERM: operation not permitted 127.0.0.1`, establishing the environment restriction. This check needs a process environment permitting a local listener.

Intermediate runs: the first four affected suites passed 69 tests. After expanding coverage, outdated single-call fixtures and a fixture parser that assumed every user message was JSON failed; those fixtures were repaired. The first broad run had 98 suites passed, 5 failed, 3 skipped; 1,018 tests passed, 32 failed, 27 skipped. The first expanded affected run had 17 suites passed, 5 failed; 198 tests passed, 33 failed. Raw logs remain at `/tmp/tutor-voice-regression.log` and `/tmp/tutor-voice-focused.log`.

Coverage includes: single successful voice call; Peer/Adult and absent-role routing; Guard precedence; unchanged output; invalid JSON and extra-key repair; truncated output and Edge `AI_OUTPUT_INVALID` repair; exhausted retries; provider/network/missing-provenance failures; exact staged attempt records; both gate-continuation paths; parser invalid types, emptiness, extra keys and non-JSON; complete suggestion tracking/export and assessment follow-up integration.

Real-model voice contrast, meaning preservation and production behavior are unverified. This record establishes local deterministic integration only.

## Revised artifact fingerprints

SHA-256 of the tested runtime files:

| File | SHA-256 |
| --- | --- |
| `src/services/prompts/tutorVoicePrompt.ts` | `a1c4c630d8a6e9b0d5e47b93b6f256f04b767096c4558648e6424aabf753883b` |
| `src/services/aiService.ts` | `dc48b484e0964c568a8df4dbeb862fc69eaf1e06d44a8fec750dd888ac03f12b` |
| `src/contexts/roomHtmlReport.ts` | `1fafe4a4ea723e0bbe17b5285bdcffb4e3fefac6035e7c2d9120b3337d372380` |
