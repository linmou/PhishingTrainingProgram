# Tutor voice-stage implementation and verification

Intent: record the local implementation, exact validation scope, and remaining verification limits for the compulsory tutor voice call.

Updated: 2026-12-14. Branch: `feat/tutor-voice-stage`. Source baseline: `2fdc73633422119fd5112f073b61f3b98fe2f9ad`; implementation is the working-tree diff.

## Result

`TutorSuggestionService.generateSuggestion` voices the final decision after the wrap-up gate, including its scripted and exhausted-regeneration continuations. The pure message builder selects Guard first, then Peer for role `low`, otherwise Adult. It sends the draft, mode, instruction and latest learner message; only `suggested_response` changes in the decision object.

The voice call uses the existing `ai-api` provider route, generation settings and JSON response mode. Its parser accepts exactly one non-empty `response` string. Format failures get the existing two-attempt limit with an appended voice-format repair instruction. Provider/network failures use the existing unsuccessful suggestion result. Provenance preserves exact provider request/output/error records with continuous ordinals and decision/voice stage labels. The HTML report exposes these labels.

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

## Validation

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

## Artifact fingerprints

SHA-256 of the tested runtime files:

| File | SHA-256 |
| --- | --- |
| `src/services/prompts/tutorVoicePrompt.ts` | `9ccc78787047d07ed9d03dfc1d9b4fe7069d577178a5e4a1831fb0f5f7b9402f` |
| `src/services/aiService.ts` | `188e5e2f20d0b4346b52daea0984dadeececc55a58d92a5e2e9164bd864eec36` |
| `src/contexts/roomHtmlReport.ts` | `1fafe4a4ea723e0bbe17b5285bdcffb4e3fefac6035e7c2d9120b3337d372380` |
