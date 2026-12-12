# Visual HTML export — 2026-12-12

Intent: record the export contract, local verification and data limitations for the visual report.

Updated: 2026-12-12. Baseline: `6ca12553eef29f376f73f95363052641ec386c04`, branch `feat/visual-html-export`. Candidate remains uncommitted.

## Changes

- FR-50 and export epic R1 now specify TXT/JSON/HTML and owner-only phishing progress history, with guard tests. `RoomContext.md` describes the shape, failure status, rendering and timestamp semantics.
- `buildRoomHtmlReport` renders the JSON export object into one offline HTML file. The modal adds Visual Report (HTML) and its viewing annotation. The report includes configuration snapshots, stat tiles, findings/jumps, an SVG timeline, historical progress per turn, scenario context and a chronological event log with type/flag filters, visible-row deltas, word diffs and raw JSON. Provider attempts expose ordinal/model/error and collapsible full requests/messages/output.
- Only the phishing room owner fetches active checklists, their items, all checklist updates and linked evidence. The service uses bounded, paginated read-only selects. Failed reads produce `learning_progress_history_status: unavailable` and an error code, while successful empty reads produce a complete empty history. JSON and HTML use the same payload; cyberbullying retains its current `learning_progress` projection.

## Verification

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

The full regression run hit the existing `promptfooSingleEvaluator` port-file timeout and a 5-second transfer-lifecycle timeout. The latter passed all 40 tests in the isolated command `npm test -- --watchAll=false --runInBand --runTestsByPath src/pages/__tests__/RoomPagePost.transferLifecycle.test.tsx`; no lifecycle code or test timeout was changed.

## Files

- Runtime: `src/contexts/roomHtmlReport.ts` (new), `src/contexts/roomExportBuilder.ts`, `src/contexts/RoomContext.tsx`, `src/pages/RoomPagePost.tsx`, `src/services/checklistService.ts`, `src/types/checklist.ts`, `src/types/index.ts`.
- Tests: `src/contexts/__tests__/roomHtmlReport.test.ts` (new), `src/services/__tests__/checklistService.exportHistory.test.ts` (new), `src/contexts/__tests__/RoomContext.roleBasedExport.test.tsx`, `src/contexts/__tests__/roomExportBuilder.test.ts`, `src/pages/__tests__/RoomPagePost.learnerSeat.test.tsx`.
- Documentation: PRD FR-50, epic `epic-exports-and-records` R1, `docs/RoomContext.md`, and this dated record. Paths above are relative to `tutor-system/`; PRD and epic remain under `_bmad-output/initiative-platform-baseline/`.

## Interpretation limits

- Individual rating timestamps and config-change records are absent from the existing export. Ratings are aggregate snapshots; configuration snapshots are labeled at the recorded review time. No extra reads were added for them.
- Suggestion shown time is estimated from the review timestamp and duration. Missing duration uses labeled review time. Historical progress without a recorded transition is unknown; findings cannot prove semantic agreement between tutor prose and classifier judgments.
- Verification uses mocked database responses and executable jsdom. Browser screenshots, live table permissions and visual appearance in real browsers remain unverified.
