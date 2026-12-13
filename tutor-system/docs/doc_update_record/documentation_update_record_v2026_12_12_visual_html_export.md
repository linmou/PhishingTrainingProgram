# Visual HTML export — 2026-12-12

Intent: record the export contract, local verification and data limitations for the visual report.

Updated: 2026-12-13. Baseline: `6ca12553eef29f376f73f95363052641ec386c04`, branch `feat/visual-html-export` (PR #153). **Released and production-verified:** merge commit `350a0b55`. Sections below are dated checkpoints.

## Production release — 2026-12-13

- **Review gates:** three Codex reviewers (`gpt-6-astra`), audits in the git-ignored `audits/` folder of the PR worktree.
  - `review`: c1 (self-contained, inert data) and c2 (role filtering) pass.
  - `rereview`: c3 (history completeness) and c5 (no regression) pass.
  - `final_gate`: f1 (faithful visualisation) and f3 (wording-only change, CI green) unanimous pass. f2 (docs) was non-blocking; its three items were fixed in `44925d7b`.
  - `validate_audit_transition.py advance_phase final_gate → production` was accepted.
- **Integration:** the branch merged `origin/no_sign_up` (`ba69ec22`, PRs #152/#154) with no file overlap. Focused export suites passed on the merged tree (93 passed). CI was green on `c1cc64c8`, and `git diff 350a0b55 c1cc64c8` is empty.
- **Deploy:** frontend only, no SQL or Edge change. Render auto-deployed `350a0b55`, which went live. The served bundle `main.5c61e397.js` contains "Visual Report (HTML)".
- **Production smoke:** `tutor-response` on production (local app from `350a0b55`) **passed**. The owner downloaded the visual report, it has no network references, and it opened via `file://` in Chromium showing the reviewed suggestion with no page errors. Fixture cleanup passed, and no `verification-locks` tag remained. Evidence: `tmp/browser_demo_runs/production-template-20261213003933-b1fef2bf` in the PR worktree.
- **Accepted code-smell notes (advisory):** the history loader reads items and gateway evidence per active checklist (phishing rooms have one learner seat, so in practice one iteration). The `session_checklists` read is bounded by the paging helper, which the detector does not see. The new test files add Testing Library lint findings.

## Verification before merge — head `1e5c2b5b` (plus the label-wording change recorded at the end of this section)

| Check | Result | Evidence |
| --- | --- | --- |
| Full idle regression (`npm run test:regression -- --runInBand`) | 175 suites passed, 6 skipped; 1,926 passed / 0 failed | `audits/evidence/reg153_head_1e5c2b5b.log` |
| Full idle regression, base `6ca12553` | 173 suites passed, 6 skipped; 1,882 passed / 0 failed | `audits/evidence/reg153_base.log` |
| CI (`gh pr checks 153`) on `1e5c2b5b` | frontend-build, frontend-jest, isolation-harness pass; Supabase Preview skipped | `audits/evidence/ci_checks_153.txt` (captured 2026-12-13T00:19:10Z; this file was overwritten from the earlier `fd3ba5b5` capture) |
| Staging real-browser `tutor-response` on `1e5c2b5b` | Pass: report downloaded, no network references, opened via `file://` in Chromium, shows the reviewed suggestion, no page errors; cleanup passed; lease released (no `verification-locks` tag remained: `audits/evidence/lease_release_check.txt`, 2026-12-13T00:32:18Z) | `tmp/browser_demo_runs/staging-template-20261213001606-310dc111` (copy in `audits/evidence/`) |
| Learner-seat load attribution | Before `1e5c2b5b`: the PR's modal tests ran first and the existing Join test timed out in 2/4 parallel runs (base 4/4 pass). After moving them to their own block: 8/8 pass | `audits/evidence/learnerseat_load_runs.txt` |

The staging fixture room has no learning targets, so the real-browser run shows an empty (complete) history. Populated evidence rendering is covered by jsdom tests only. Production acceptance runs after merge.

Label wording (after `1e5c2b5b`): the report now says "status transitions and manual status edits without an evidence record are not included in this export". Tutor-entered evidence (`tutor_manual`) is included and labelled; a status change made without evidence is not. Renderer test updated; FR-50, epic R1 and RoomContext.md match.

## Earlier checkpoint — source-attribution and mixed-timestamp fix (commit 215262bb)

The renderer now labels evidence actors from `detection_method`: classifier for `ai_analysis`, tutor for `tutor_manual`, learner self-assessment for `student_self_assessment`, otherwise the escaped raw method. Classifier gate findings require `ai_analysis` evidence. Invalid evidence/message timestamps sort after dated records, with "Time unavailable" log positions and learner grid headers. Unknown-time rows do not affect dated turn boundaries, cumulative evidence or time-based findings. TXT/JSON builder wording required no change.

Five added renderer cases cover mixed source labels, unknown methods, non-classifier finding suppression, and unsorted valid/invalid messages and evidence together (grid boundaries, event order, invalid-time finding exclusion, deltas and timeline). Assertions inspect report structure and deterministic labels. Only the renderer, its test file and the four named documentation files change.

Local re-verification on `fd3ba5b5` plus this fix used mocked Supabase/gateway responses and executable jsdom. Commands ran from `tutor-system/`:

```sh
rtk proxy env CI=true OAI_MODEL=ci-test-model REACT_APP_SUPABASE_URL=http://127.0.0.1:54321 REACT_APP_SUPABASE_ANON_KEY=ci-placeholder npx react-scripts test --watchAll=false --runInBand src/contexts/__tests__/roomHtmlReport.test.ts src/contexts/__tests__/roomExportBuilder.test.ts src/contexts/__tests__/RoomContext.roleBasedExport.test.tsx src/services/__tests__/checklistService.exportHistory.test.ts
rtk proxy npx tsc --noEmit
```

| Check | Current-fix result | Evidence |
| --- | --- | --- |
| Four focused suites | Exit 0; 67 passed / 0 failed, 4 suites passed | `tmp/visual-html-c4-c6-focused.log` |
| TypeScript | Exit 2; 428 repository diagnostics, zero in `roomHtmlReport.ts` or `roomHtmlReport.test.ts` | `tmp/visual-html-c4-c6-tsc.log` |
| Diff whitespace check | Passed | `git diff --check` |

Verified source SHA-256 values (paths relative to `tutor-system/`):

```text
b82b06121fdaf0cc55cdbf21551d012e190757007b63fa7e7d3130406f9b89f3  src/contexts/roomHtmlReport.ts
a665bf19b8c37cf612bb635afb6460c4d608fcff867c49c47543ca7145c1f577  src/contexts/__tests__/roomHtmlReport.test.ts
```

These changes were committed as 215262bb and are verified by "Current verification" above.

## Earlier checkpoint — exact-head evidence for fd3ba5b5

These supplied artifacts were inspected locally for this correction; their commands were not rerun here. They supersede the earlier local-only verification gaps for that exact head, not for the current fix.

| Check | Result for recorded commit | Local evidence |
| --- | --- | --- |
| Full idle regression, head `fd3ba5b5` | 1,921 passed / 0 failed; 175 suites passed, 6 skipped; 62 tests skipped | `audits/evidence/reg153_head.log` |
| Full idle regression, base `6ca12553` | 1,882 passed / 0 failed; 173 suites passed, 6 skipped; 62 tests skipped | `audits/evidence/reg153_base.log` |
| CI on `fd3ba5b5` | Green: frontend-build, frontend-jest, isolation-harness; Supabase Preview skipped | captured at 2026-12-12T23:53:21Z; the evidence file was later overwritten with the `1e5c2b5b` capture |
| Staging real-browser `tutor-response` on `fd3ba5b5` | Pass, including room cleanup; saved HTML and screenshot | `tmp/browser_demo_runs/staging-template-20261212235040-4492d521`; review copy at `audits/evidence/staging-template-20261212235040-4492d521/report.json` |

The staging fixture has no active checklists or evidence rows. It verifies that recorded browser journey and appearance, not populated-history attribution or mixed timestamps. Production acceptance remains unverified. This correction requires its own verification; the earlier exact-head CI/browser/full-regression passes must not be carried forward as passes for the modified renderer.

## Changes

- FR-50 and export epic R1 now specify TXT/JSON/HTML and owner-only phishing progress history, with guard tests. `RoomContext.md` describes the shape, failure status, rendering and timestamp semantics.
- `buildRoomHtmlReport` renders the JSON export object into one offline HTML file. The modal adds Visual Report (HTML) and its viewing annotation. The report includes configuration snapshots, stat tiles, findings/jumps, an SVG timeline, evidence per turn with current final item snapshots, scenario context and a chronological event log with type/flag filters, visible-row deltas, word diffs and raw JSON. Provider attempts expose ordinal/model/error and collapsible full requests/messages/output.
- Only the phishing room owner fetches active checklists/items directly and evidence records through the existing gateway. JSON and HTML use the same payload; TXT reports the same history status and details.

## Evidence-only history contract

- Owner-provided production finding: the app has no Supabase Auth session (`auth.uid()` is null). Anon RLS returned active `session_checklists`/`checklist_items`, but returned 0 of 7 `checklist_updates` and 0 of 6 `coverage_evidence` rows. Successful direct reads therefore did not establish an empty history. This finding is supplied evidence, not a live check performed for this revision.
- The history shape is `{ checklists: [{ id, student_id, progress_policy_version, items }], coverage_evidence }`. Checklist/item paging advances by actual row count until an empty page. For every active `transfer_v1` checklist, `transferAssessmentService.readLearningEvidence(roomId, checklistId)` calls `read_learning_evidence` using the current owner application identity in `x-application-user-id`; the existing gateway delegates authorization to `read_learning_evidence_v1`. Evidence is globally sorted by timestamp, then ID. Legacy checklists retain their item snapshots without an unsupported evidence query.
- One `learning_progress_history_status` is used in JSON, TXT and the HTML header. `complete` means every active checklist's evidence was read through the gateway, including a successful zero-row result or no active checklists. `incomplete` retains available history and lists sorted `unread_checklist_ids` for non-transfer policies. Any read failure takes precedence: `unavailable` includes `learning_progress_history_error_code` and omits partial history while the rest of the download still succeeds.
- HTML treats each evidence row as a KP event, displaying its detection-method source, evidence text, analysis, confidence and a linked message when present. Its grid records cumulative validly timestamped evidence before the next dated learner message, highlights new evidence during a turn, and shows final current status/understanding separately. Unknown-time records appear after dated records and do not contribute to cumulative cells. Legacy cells explicitly say evidence was not read. The report label is: "Progress events come from evidence records (classifier, tutor or learner, as labelled); status transitions and manual status edits without an evidence record are not included in this export".
- Consolidation-gate findings compare blocked KPs with `ai_analysis` evidence strictly before the parent learner message, without claiming historical coverage status. Other detection methods, invalid evidence timestamps, evidence at the parent timestamp or during generation do not trigger a finding; missing/invalid/non-student parents suppress it. Estimated suggestion display time remains a display label only.
- Tests exercise owner identity headers and one gateway call per active transfer checklist, 1,001 paginated items under 100/500-row caps, global evidence chronology and ID ties, legacy snapshots, later-page/gateway failures, malformed responses, download statuses across formats, evidence timeline/grid rendering, gate timing and existing cyberbullying projections.

## Earlier local-only verification — f5cbb4fb plus evidence-only changes

Environment: local mocked Supabase/gateway and jsdom, with `CI=true OAI_MODEL=ci-test-model REACT_APP_SUPABASE_URL=http://127.0.0.1:54321 REACT_APP_SUPABASE_ANON_KEY=ci-placeholder`. Commands run from `tutor-system/`.

| Check | Result | Evidence |
| --- | --- | --- |
| Six focused suites, latest results per suite | 79 tests passed: initial 75 passed, then final HTML 16 passed and role/download 27 passed after four added cases | `tmp/evidence-only-focused.log`, `tmp/evidence-only-final-focused.log`, `tmp/evidence-only-role-final.log` |
| `npm run test:tasks` | Exit 0; 3 suites, 55 tests passed (12 + 22 + 21) | `tmp/evidence-only-tasks.log` |
| `npx tsc --noEmit` | Exit 2; 428 repository diagnostics, zero in the nine changed TypeScript files | `tmp/evidence-only-tsc-final.log` |
| `git diff --check` | Passed | Local diff check |

Focused command: `npm test -- --watchAll=false --runInBand --runTestsByPath src/services/__tests__/checklistService.exportHistory.test.ts src/contexts/__tests__/RoomContext.roleBasedExport.test.tsx src/contexts/__tests__/roomHtmlReport.test.ts src/contexts/__tests__/roomExportBuilder.test.ts src/contexts/__tests__/roomExportBuilder.transfer.test.ts src/services/__tests__/cyberbullyingProgress.test.ts`.

The download integration ran the real checklist service and transfer gateway facade against mocked responses, asserted the owner actor header, and produced JSON/HTML/TXT for successful evidence, mixed transfer/legacy checklists, and a gateway `FORBIDDEN` error. HTML tests executed the exported controls in jsdom and inspected event times, source links, per-turn evidence cells and final snapshot columns. Real browser visual appearance and deployed behavior had not been verified at this earlier local-only checkpoint; the later exact-head browser evidence is recorded separately above.

Final affected-suite commands used the same environment and test flags above: `--runTestsByPath src/contexts/__tests__/RoomContext.roleBasedExport.test.tsx src/contexts/__tests__/roomHtmlReport.test.ts`, then `--runTestsByPath src/contexts/__tests__/RoomContext.roleBasedExport.test.tsx`. The first rerun passed all 16 HTML tests but failed three newly added cyberbullying TXT assertions: the fixture had no items, so existing TXT behavior correctly omitted the progress section. The test expectation was corrected to preserve that behavior; all 27 role/download tests then passed. This was a test-fixture correction, with no runtime change. Combined latest focused results are 79/79; `test:tasks` adds 55/55, for 134 passing tests.

Files edited in this revision: `src/services/checklistService.ts`, `src/contexts/roomExportBuilder.ts`, `src/contexts/roomHtmlReport.ts`, `src/types/checklist.ts`, `src/types/index.ts`; their three focused test files (`checklistService.exportHistory`, `RoomContext.roleBasedExport`, `roomHtmlReport`); `docs/RoomContext.md`, this record, PRD FR-50 and epic R1. The existing `RoomContext.tsx` owner boundary and error handling were exercised through the integration tests.

Runtime/type SHA-256 values at that earlier checkpoint (paths relative to `tutor-system/`; not hashes of the current c4/c6 fix):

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

At this superseded checkpoint, real-browser download/open and visual checks, staging acceptance, production acceptance and hosted PR CI were pending. No build result was claimed for that revision; the build below belongs to the earlier candidate. Live permissions, columns, row visibility and compatibility with the deployed backend were unverified at this checkpoint.

The focused run passed the service, renderer, JSON/TXT builder, owner download integration and cyberbullying suites, including all nine newly added cases. Four `RoomPagePost.learnerSeat` tests failed to find the expected Join button. That suite mocks `RoomContext`; its three download-modal tests passed. The isolated rerun (`npm test -- --watchAll=false --runInBand --runTestsByPath src/pages/__tests__/RoomPagePost.learnerSeat.test.tsx`, same environment) also had four Join-button failures. These failed runs are retained as failed evidence; baseline reproduction was not performed.

The full regression also passed the changed service, renderer and owner download integration suites. Its failures were:

- `RoomPagePost.learnerSeat.test.tsx`: three Join-button lookup failures.
- `ai_assistant.bdd.test.tsx`: one AI suggestion tracking timeout (5 seconds).
- `real_time_chat.bdd.test.tsx`: one message-exchange timeout and six missing-room-title assertions.
- `ai_suggestion_tracking.bdd.test.tsx`: two timeouts (TXT export and persistent tracking) and one response-time assertion.
- `tutor_response_rating_gate.integration.test.tsx`: one reply/feedback timeout (5 seconds).
- `promptfooSingleEvaluator.test.ts`: one local evaluator port-file timeout.

That broad run was not green; its failures were not attributed to the baseline by a baseline run at that checkpoint. The TypeScript result at that checkpoint likewise reported repository diagnostics, not a clean repository-wide compile. The later passing idle head/base runs are recorded separately above.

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
- The real-browser staging runs (`fd3ba5b5`, `1e5c2b5b`) used an empty-history fixture. Populated evidence rendering is verified by jsdom tests only. Production acceptance runs after merge.
