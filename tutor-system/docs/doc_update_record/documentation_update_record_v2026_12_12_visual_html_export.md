# Visual HTML export — 2026-12-12

Intent: record the export contract, local verification and data limitations for the visual report.

Updated: 2026-12-12. Baseline: `6ca12553eef29f376f73f95363052641ec386c04`, branch `feat/visual-html-export`. Audited candidate: `f5cbb4fb4db6d8bf05d3993c9addecbae7c1b364`. Current verification target: that candidate plus the local evidence-only history changes described below.

## Changes

- FR-50 and export epic R1 now specify TXT/JSON/HTML and owner-only phishing progress history, with guard tests. `RoomContext.md` describes the shape, failure status, rendering and timestamp semantics.
- `buildRoomHtmlReport` renders the JSON export object into one offline HTML file. The modal adds Visual Report (HTML) and its viewing annotation. The report includes configuration snapshots, stat tiles, findings/jumps, an SVG timeline, evidence per turn with current final item snapshots, scenario context and a chronological event log with type/flag filters, visible-row deltas, word diffs and raw JSON. Provider attempts expose ordinal/model/error and collapsible full requests/messages/output.
- Only the phishing room owner fetches active checklists/items directly and classifier evidence through the existing gateway. JSON and HTML use the same payload; TXT reports the same history status and details.

## Evidence-only history contract

- Owner-provided production finding: the app has no Supabase Auth session (`auth.uid()` is null). Anon RLS returned active `session_checklists`/`checklist_items`, but returned 0 of 7 `checklist_updates` and 0 of 6 `coverage_evidence` rows. Successful direct reads therefore did not establish an empty history. This finding is supplied evidence, not a live check performed for this revision.
- The history shape is `{ checklists: [{ id, student_id, progress_policy_version, items }], coverage_evidence }`. Checklist/item paging advances by actual row count until an empty page. For every active `transfer_v1` checklist, `transferAssessmentService.readLearningEvidence(roomId, checklistId)` calls `read_learning_evidence` using the current owner application identity in `x-application-user-id`; the existing gateway delegates authorization to `read_learning_evidence_v1`. Evidence is globally sorted by timestamp, then ID. Legacy checklists retain their item snapshots without an unsupported evidence query.
- One `learning_progress_history_status` is used in JSON, TXT and the HTML header. `complete` means every active checklist's evidence was read through the gateway, including a successful zero-row result or no active checklists. `incomplete` retains available history and lists sorted `unread_checklist_ids` for non-transfer policies. Any read failure takes precedence: `unavailable` includes `learning_progress_history_error_code` and omits partial history while the rest of the download still succeeds.
- HTML treats each evidence row as a KP event at its timestamp, displaying evidence text, analysis, confidence and a linked message when present. Its grid records cumulative evidence before the next learner message, highlights new evidence during a turn, and shows final current status/understanding separately. Legacy cells explicitly say evidence was not read. The report label is: "Progress events come from classifier evidence; status transitions and teacher manual edits are not included in this export".
- Consolidation-gate findings compare blocked KPs with evidence strictly before the parent learner message, without claiming historical coverage status. Evidence at the parent timestamp or during generation does not trigger a finding; missing/invalid/non-student parents suppress it. Estimated suggestion display time remains a display label only.
- Tests exercise owner identity headers and one gateway call per active transfer checklist, 1,001 paginated items under 100/500-row caps, global evidence chronology and ID ties, legacy snapshots, later-page/gateway failures, malformed responses, download statuses across formats, evidence timeline/grid rendering, gate timing and existing cyberbullying projections.

## Current local verification

Environment: local mocked Supabase/gateway and jsdom, with `CI=true OAI_MODEL=ci-test-model REACT_APP_SUPABASE_URL=http://127.0.0.1:54321 REACT_APP_SUPABASE_ANON_KEY=ci-placeholder`. Commands run from `tutor-system/`.

| Check | Result | Evidence |
| --- | --- | --- |
| Six focused suites, latest results per suite | 79 tests passed: initial 75 passed, then final HTML 16 passed and role/download 27 passed after four added cases | `tmp/evidence-only-focused.log`, `tmp/evidence-only-final-focused.log`, `tmp/evidence-only-role-final.log` |
| `npm run test:tasks` | Exit 0; 3 suites, 55 tests passed (12 + 22 + 21) | `tmp/evidence-only-tasks.log` |
| `npx tsc --noEmit` | Exit 2; 428 repository diagnostics, zero in the nine changed TypeScript files | `tmp/evidence-only-tsc-final.log` |
| `git diff --check` | Passed | Local diff check |

Focused command: `npm test -- --watchAll=false --runInBand --runTestsByPath src/services/__tests__/checklistService.exportHistory.test.ts src/contexts/__tests__/RoomContext.roleBasedExport.test.tsx src/contexts/__tests__/roomHtmlReport.test.ts src/contexts/__tests__/roomExportBuilder.test.ts src/contexts/__tests__/roomExportBuilder.transfer.test.ts src/services/__tests__/cyberbullyingProgress.test.ts`.

The download integration runs the real checklist service and transfer gateway facade against mocked responses, asserts the owner actor header, and produces JSON/HTML/TXT for successful evidence, mixed transfer/legacy checklists, and a gateway `FORBIDDEN` error. HTML tests execute the exported controls in jsdom and inspect event times, source links, per-turn evidence cells and final snapshot columns. Real browser visual appearance and deployed behavior are unverified for this revision.

Final affected-suite commands used the same environment and test flags above: `--runTestsByPath src/contexts/__tests__/RoomContext.roleBasedExport.test.tsx src/contexts/__tests__/roomHtmlReport.test.ts`, then `--runTestsByPath src/contexts/__tests__/RoomContext.roleBasedExport.test.tsx`. The first rerun passed all 16 HTML tests but failed three newly added cyberbullying TXT assertions: the fixture had no items, so existing TXT behavior correctly omitted the progress section. The test expectation was corrected to preserve that behavior; all 27 role/download tests then passed. This was a test-fixture correction, with no runtime change. Combined latest focused results are 79/79; `test:tasks` adds 55/55, for 134 passing tests.

Files edited in this revision: `src/services/checklistService.ts`, `src/contexts/roomExportBuilder.ts`, `src/contexts/roomHtmlReport.ts`, `src/types/checklist.ts`, `src/types/index.ts`; their three focused test files (`checklistService.exportHistory`, `RoomContext.roleBasedExport`, `roomHtmlReport`); `docs/RoomContext.md`, this record, PRD FR-50 and epic R1. The existing `RoomContext.tsx` owner boundary and error handling were exercised through the integration tests.

Runtime/type SHA-256 values (paths relative to `tutor-system/`):

```text
3a56fcac34cd038ce8e897d7caacc5b60d865f9c9f1cd1f42058888b656f0a36  src/services/checklistService.ts
434823f2d4c99faeac0fef8a5d275ccb71979d7851151a3dfbe19c45e9e8b75f  src/contexts/roomExportBuilder.ts
67bd21c1c6dc9f5f3cc9c10f5e12f9bb5636143523410cb52b358f14028efc66  src/contexts/roomHtmlReport.ts
51191b1c8842b582ad24c18f6f9f6d717d19c74e6c8173077e2575aa23c1dfa6  src/types/checklist.ts
94f247cbfba9803091749be0efc1aa5b2e544d513b82c50ee9f05ce6e695b3b9  src/types/index.ts
```

## Previous audit verification (superseded history implementation)

The following results belong to the earlier direct-update/evidence-read implementation. They are retained as historical evidence, not verification of the evidence-only revision. Environment used the same local test variables above; logs are in worktree `tmp/visual-html-fixes-*.log`.

| Check | Result | Evidence |
| --- | --- | --- |
| Seven focused suites listed below | Exit 1; 6 suites passed, 1 failed; 77 tests passed, 4 failed | `tmp/visual-html-fixes-focused.log` |
| `npm run test:tasks` | Exit 0; 3 suites, 55 tests passed (12 + 22 + 21) | `tmp/visual-html-fixes-tasks.log` |
| `npm run test:regression -- --runInBand` | Exit 1; 169 suites passed, 6 failed, 6 skipped; 1,896 tests passed, 16 failed, 62 skipped; 1 snapshot passed (875.54 s) | `tmp/visual-html-fixes-regression.log` |
| `npx tsc --noEmit` (repository run, changed-file diagnostics checked separately) | Exit 2; 428 repository diagnostics, zero in the nine changed TypeScript files | `tmp/visual-html-fixes-tsc.log` |
| Isolated learner-seat rerun | Exit 1; 7 tests passed, 4 failed | `tmp/visual-html-fixes-learner-seat-rerun.log` |
| Isolated TXT-export BDD rerun (default timeout) | Exit 1; 1 failed, 10 skipped; 5-second timeout | `tmp/visual-html-fixes-txt-bdd-rerun.log` |
| TXT-export BDD diagnostic with `--testTimeout=30000` | Exit 0; 1 passed, 10 skipped | `tmp/visual-html-fixes-txt-bdd-diagnostic.log` |

Real-browser download/open and visual checks, staging acceptance, production acceptance and hosted PR CI remain pending. No current build result is claimed for these fixes; the build below is earlier evidence. Live permissions, columns, row visibility and compatibility with the deployed backend remain unverified.

The focused run passed the service, renderer, JSON/TXT builder, owner download integration and cyberbullying suites, including all nine newly added cases. Four `RoomPagePost.learnerSeat` tests failed to find the expected Join button. That suite mocks `RoomContext`; its three download-modal tests passed. The isolated rerun (`npm test -- --watchAll=false --runInBand --runTestsByPath src/pages/__tests__/RoomPagePost.learnerSeat.test.tsx`, same environment) also had four Join-button failures. These failed runs are retained as failed evidence; baseline reproduction was not performed.

The full regression also passed the changed service, renderer and owner download integration suites. Its failures were:

- `RoomPagePost.learnerSeat.test.tsx`: three Join-button lookup failures.
- `ai_assistant.bdd.test.tsx`: one AI suggestion tracking timeout (5 seconds).
- `real_time_chat.bdd.test.tsx`: one message-exchange timeout and six missing-room-title assertions.
- `ai_suggestion_tracking.bdd.test.tsx`: two timeouts (TXT export and persistent tracking) and one response-time assertion.
- `tutor_response_rating_gate.integration.test.tsx`: one reply/feedback timeout (5 seconds).
- `promptfooSingleEvaluator.test.ts`: one local evaluator port-file timeout.

The broad run is not green; these failures have not been attributed to the baseline by a baseline run. The current TypeScript result likewise reports repository diagnostics, not a clean repository-wide compile.

TXT diagnostic command: `npm test -- --watchAll=false --runInBand --runTestsByPath src/__tests__/ai_suggestion_tracking.bdd.test.tsx --testNamePattern='Export tracking data as TXT' --testTimeout=30000` with the same local environment. The same isolated command without `--testTimeout` failed at its default 5-second limit; the 30-second diagnostic passed the existing TXT summary assertions in 5.691 seconds. Its checklist mock omits `getLearningProgressHistory`, so this BDD case exercises the unavailable-history fallback; the owner download integration suite separately covers all three statuses. This does not supersede the failed standard regression or establish baseline attribution. No test source timeout was changed. Final `git diff --check` passed.

Files changed for this repair (relative to `tutor-system/` except the requirement documents):

- Runtime/types: `src/services/checklistService.ts`, `src/types/checklist.ts`, `src/types/index.ts`, `src/contexts/roomExportBuilder.ts`, `src/contexts/roomHtmlReport.ts`, `src/contexts/RoomContext.tsx`.
- Tests: `src/services/__tests__/checklistService.exportHistory.test.ts`, `src/contexts/__tests__/roomHtmlReport.test.ts`, `src/contexts/__tests__/RoomContext.roleBasedExport.test.tsx`.
- Documentation: `docs/RoomContext.md`, this dated record, and `_bmad-output/initiative-platform-baseline/{prd-tutor-platform/prd-tutor-platform.md,tickets/epic-exports-and-records/epic-exports-and-records.md}`.

## Earlier candidate verification (not rerun evidence for these fixes)

Commands run from `tutor-system/`. Test commands use `CI=true OAI_MODEL=ci-test-model REACT_APP_SUPABASE_URL=http://127.0.0.1:54321 REACT_APP_SUPABASE_ANON_KEY=ci-placeholder`. Full command output is retained in worktree `tmp/visual-html-*.log` for review; these are temporary verification artifacts.

| Check | Result | Evidence |
| --- | --- | --- |
| Focused suites (command below) | 7 suites, 72 tests passed | `tmp/visual-html-focused-final.log` |
| `npm run test:tasks` | 3 suites, 55 tests passed (12 + 22 + 21) | `tmp/visual-html-tasks.log` |
| `npx tsc --noEmit` | Repository-wide errors; zero diagnostics in changed files | `tmp/visual-html-tsc-final.log` |
| `npm run test:regression -- --runInBand` | 173 suites passed, 2 failed, 6 skipped; 1,901 tests passed, 2 failed, 62 skipped; 1 snapshot passed | `tmp/visual-html-regression.log` |
| `npm run build` (same environment, without CI) | Blocked by sandbox cache write through symlinked `node_modules` | `tmp/visual-html-build.log` |
| Same build entry with local caches | Compiled successfully; JS 204.19 kB gzip, CSS 17.91 kB gzip | `tmp/visual-html-build-local-cache-final.log` |
| Transfer-lifecycle isolated rerun | 1 suite, 40 tests passed | `tmp/visual-html-lifecycle-rerun.log` |

Focused command:

```sh
npm test -- --watchAll=false --runInBand --runTestsByPath \
  src/contexts/__tests__/roomHtmlReport.test.ts \
  src/services/__tests__/checklistService.exportHistory.test.ts \
  src/contexts/__tests__/roomExportBuilder.test.ts \
  src/contexts/__tests__/roomExportBuilder.transfer.test.ts \
  src/contexts/__tests__/RoomContext.roleBasedExport.test.tsx \
  src/pages/__tests__/RoomPagePost.learnerSeat.test.tsx \
  src/services/__tests__/cyberbullyingProgress.test.ts
```

Executable jsdom output: `HTML jsdom smoke: 7 chronological events; type + flagged filters; visible-row delta; hidden-row jump; 0 script errors.` The fixture also verifies inert `</script><img src=x onerror=alert(1)>` text, JSON round-trip parity, two provenance attempts, teacher word diff, hidden private sections for learners/observers, and unknown historical states. Service fixtures verify 1,001 updates and linked evidence over multiple pages/batches; provider tests verify HTML MIME/filename/revocation and that a failed history read still produces the download.

The first focused run exposed an existing source-wiring assertion that only allowed a JSON branch; it now accepts the shared JSON/HTML branch. Existing typed fixtures in that test were brought into line with current `Room`, feedback and prompt configuration interfaces. The initial compiler run also caught a Set iteration unsupported by the ES5 target; the renderer now iterates an array. Both corrections are included in the passing focused rerun.

Build workaround: `OAI_MODEL=ci-test-model REACT_APP_SUPABASE_URL=http://127.0.0.1:54321 REACT_APP_SUPABASE_ANON_KEY=ci-placeholder node ../tmp/visual-html-build-local-cache.cjs`. This temporary runner calls the existing `scripts/react-scripts.js build` entry point and only redirects Webpack, Babel, ESLint and TypeScript cache paths into worktree `tmp/visual-html-build-cache/`. Lint/type checking and production optimizations remain enabled.

The first redirect attempt did not reach CRA's spawned compiler and reproduced the cache permission error (`tmp/visual-html-build-local-cache.log`). The final runner preloads the override only in that compiler child; its log confirms the cache location and successful compilation. Build artifacts are `build/static/js/main.297f878e.js` and `build/static/css/main.3170ec88.css`. Browserslist reports its existing data is outdated. Final `git diff --check` passes.

The earlier full regression run hit a `promptfooSingleEvaluator` port-file timeout and a 5-second transfer-lifecycle timeout. Baseline reproduction was not performed, so their attribution as pre-existing failures is unverified. The latter passed all 40 tests in the isolated command `npm test -- --watchAll=false --runInBand --runTestsByPath src/pages/__tests__/RoomPagePost.transferLifecycle.test.tsx`; that isolated pass does not make the earlier broad run green.

## Files

- Runtime: `src/contexts/roomHtmlReport.ts` (new), `src/contexts/roomExportBuilder.ts`, `src/contexts/RoomContext.tsx`, `src/pages/RoomPagePost.tsx`, `src/services/checklistService.ts`, `src/types/checklist.ts`, `src/types/index.ts`.
- Tests: `src/contexts/__tests__/roomHtmlReport.test.ts` (new), `src/services/__tests__/checklistService.exportHistory.test.ts` (new), `src/contexts/__tests__/RoomContext.roleBasedExport.test.tsx`, `src/contexts/__tests__/roomExportBuilder.test.ts`, `src/pages/__tests__/RoomPagePost.learnerSeat.test.tsx`.
- Documentation: PRD FR-50, epic `epic-exports-and-records` R1, `docs/RoomContext.md`, and this dated record. Paths above are relative to `tutor-system/`; PRD and epic remain under `_bmad-output/initiative-platform-baseline/`.

## Interpretation limits

- Individual rating timestamps and config-change records are absent from the existing export. Ratings are aggregate snapshots; configuration snapshots are labeled at the recorded review time. No extra reads were added for them.
- Suggestion shown time is estimated from the review timestamp and duration. Missing duration uses labeled review time. Historical progress without a recorded transition is unknown; findings cannot prove semantic agreement between tutor prose and classifier judgments.
- Verification uses mocked database responses and executable jsdom. Browser screenshots, live table permissions and visual appearance in real browsers remain unverified.
