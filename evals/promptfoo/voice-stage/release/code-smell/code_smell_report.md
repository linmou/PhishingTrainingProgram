# Voice-stage code-smell review

Intent: record scoped static evidence, dispositions, and remaining coverage for the main agent's release review.

Updated: 2026-12-17. Initial reviewed HEAD: `066c05e20869fe16d249a1f32e1e4387aeff3c21`; comparison ref: `origin/no_sign_up` = `2fdc73633422119fd5112f073b61f3b98fe2f9ad`. Main agent subsequently committed `3e9003f` and changed two test assertions; post-fix ESLint verification completed.

## Current status

**Incomplete — usable scoped evidence with explicit coverage gaps.** No unresolved new production-code defect found. CSM03 and CSM05 are resolved; CSM01, CSM02 and CSM04 are bounded release-executor dispositions. The corrected voice-stage test passed ESLint with zero findings (`eslint-voice-fixed.json`). The aggregate runner and baseline comparison finished. Runner exit 0 still means **incomplete** because coverage.complete is false. No review process remains running.

Final main-agent verification: bounded full Jest PASSED, exit 0 — 177 suites, 1,976 tests, 62 skipped, 1 snapshot, 92 seconds. Build-final exited 0. Final TypeScript comparison exited 0 with 427 current versus 428 baseline diagnostics and no new diagnostics; the raw compiler remains non-clean because of baseline debt. The earlier contended Jest failure (6 suites / 15 tests, complete log) is superseded by this full passing rerun. These full-run outcomes are supplied by the main agent; this reviewer independently verified the static checks recorded below.

Scope: 19 changed app/runtime/test files and 53 evaluation scripts (72 code files total), including `release/verify-deployment.cjs`. The exact initial 71-file inventory and SHA-256 values are in `scope-final.json`; `supplemental-checks.json` adds deployment verification and refreshed typecheck-script evidence. All 72 passed syntax and code-only Gitleaks checks at their recorded snapshots. Evaluation scripts are outside the child skill's selected package roots: supplemental syntax/secrets/clones and targeted manual review are not full package-tool coverage.

## Findings and dispositions

| ID | Evidence and location | Disposition and action |
| --- | --- | --- |
| CSM01 | **static_risk**, `evals/promptfoo/voice-stage/release/holdout/run.cjs:60`: freeze is saved before packaged cases; interruption between writes causes rerun to find the freeze but fail reading missing packaged cases. | **Excepted, bounded to this completed frozen run, release-executor disposition in this session.** Runner itself is included in frozen hashes. Main agent reports verified completed artifacts, 48 packaging/replay comparisons, 514 hashes, and 272 calls with zero new calls on full resume. Preserve those frozen artifacts. For a future fresh-run harness, save packaged inputs before committing freeze or implement explicit verified recovery. Interrupted fresh initialization is not claimed tested. |
| CSM02 | **static_risk**, `2026-12-14-voice-iterations-2/prepare.cjs:25,29`, with `common.cjs:15`: unconditional symlink creation and exclusive `wx` writes stop preparation reruns after partial checkpoint creation. | **Excepted for frozen historical experiment scripts, release-executor disposition.** `prepare.cjs:48-64` includes harness source in freeze hashes. Mutating historical scripts would change recorded identity. Future preparation should verify and reuse matching files/symlinks and reject mismatches. No historical artifact mutation requested. |
| CSM03 | **static_risk**, `release/verify-types.cjs:13`: tracked-only diff omitted untracked additions from the baseline overlay. Earlier historical helpers also compare HEAD rather than the release base. | **Resolved in current release helper by main agent.** Source now unions `git diff` with `git ls-files --others --exclude-standard`, uses `origin/no_sign_up`, and suppresses candidate-only files in the baseline host. Syntax/secrets passed after the fix. Historical helpers remain historical evidence, not release baseline authority. |
| CSM04 | **observed_static_clone**, `tutor-system/src/services/aiService.ts:776-784,838-846`: nine-line retry/error bookkeeping clone (65 tokens). | **Excepted, release-executor disposition.** Decision and voice share the existing two-attempt format-repair/error/provenance contract; separate stages retain their own parsing/messages and the exact i2 runtime. `tutor-response-contract.md:68,74,83-84` supports stage ordering and retry policy. No additional extraction or runtime edit required. |
| CSM05 | **configured lint findings**, `tutor-system/src/services/__tests__/aiService.voiceStage.test.ts:156,172`: two `jest/no-conditional-expect` errors. | **Resolved.** Main agent replaced conditional assertions with unconditional expectations over explicit alternatives. Review rerun exited 0 with zero findings; see `eslint-voice-fixed.json`. |

Remaining ESLint results: **25 errors and 3 warnings at preexisting source lines**, covering testing-library rules, a hook-name candidate, import ordering, and conditional assertions in existing request-ownership tests. Each of these source lines exists in `origin/no_sign_up`; `lint-dispositions.json` records file/line/rule evidence. The initial scan had 27 errors and 3 warnings total. Whole-file baseline lint via stdin independently reproduced exactly 25 errors and 3 warnings; see `eslint-baseline.json`.

Clone scan: 90 exact pairs / 1,779 duplicated lines in the initial 71-file scan. 31 pairs contain identical full line spans in the baseline; 59 are new-or-changed candidates, mostly copied experiment harnesses. `clone-dispositions.json` gives every pair's locations and base check. The tool's default `isNew:false` is not a baseline comparison. Frozen experiment copies are retained with their source-hash provenance; no blanket safe-deletion claim. The initial basename-only clone report is superseded by `clones-final/jscpd-report.json`, which uses absolute locations.

## Tool outcomes and precise setup

- Freshness: **fresh**, exit 0, no changed inputs, modified copies or provisional managed blocks (`freshness.json`).
- Initial toolchain status: exit 1. Missing: ast-grep 0.51.3, Deno 2.9.6 (check/lint/cycles), jscpd 5.4.3, lizard 1.26.1, Squawk 2.75.0, managed Gitleaks v8.30.1, plus unverified bundled SQL fixtures.
- **Resolved setup:** meta-skill Install tools completed with all installation commands and fixtures passing; child toolchain status now exits 0. Isolated install target is this review's ignored `.tools/`; the child `.tools` link targets that worktree-local directory.
- Scoped runner finished: all 19 changed `tutor-system` files, `--install never`, repository detector manifest. ESLint and jscpd completed; package-wide tsc exited 2 (427 diagnostics recorded by the main agent as baseline debt). Behavioral adapter scanned 172 package files, status **partial**, no findings attributed to the three changed runtime files.
- Initial runner PATH misses: Knip normal/production, Madge and Depcheck returned 127. Direct cached-tool reruns outside the main checkout were then launched. Knip normal and production exited 1 with advisory candidates; Madge exited 1 with two existing cycles. Depcheck output exceeded capture budget, so its detailed result is not usable coverage yet.
- Knip marks three BDD/test files unused: framework entrypoint inference is insufficient evidence to delete tests. Production-only candidates include `TutorSuggestionService` and other existing public exports; they are not automatically test-only or dead. Exact scoped findings and normal/production comparison were retained in `knip-scoped.json`.
- Madge reports `services/transferAssessmentService.ts <-> services/supabase.ts` and `types/index.ts <-> services/prompts/types.ts`. Their participating files are outside this diff; these are inherited import-graph candidates.
- The runner stalled in `npm audit`; its own audit process was terminated to unblock scoped checks. Its later repository-history Gitleaks scan was also terminated to limit resource consumption; the changed-code scans passed independently. Dependency vulnerability and complete repository-history secret coverage remain **failed/unverified**, not clean. Runner steps have now finished.
- Initial stdin secret scan with JSON output to `/dev/stdout` failed (destination not writable). Corrected stdin-only scans all exited 0; no source, Match or Secret values were retained. This code-only check does not certify all repository/history secrets.
- Whitespace: `rtk proxy git diff --check origin/no_sign_up -- tutor-system/src` exited 0.

Exact installation command:

```sh
rtk proxy python3 /Users/admin/.agents/skills/code-smell-monitor/scripts/child_skill.py install-tools --repo . --child .agents/skills/phishingtrainingprogram-code-smell-monitor --tools-dir evals/promptfoo/voice-stage/release/code-smell/.tools
rtk proxy python3 .agents/skills/phishingtrainingprogram-code-smell-monitor/scripts/toolchain.py status
```

The scoped runner uses:
`rtk proxy python3 .agents/skills/phishingtrainingprogram-code-smell-monitor/scripts/code_smell_monitor.py --repo tutor-system --scope <the 19 app paths in scope-final.json, relative to tutor-system> --install never --local-detectors .agents/skills/phishingtrainingprogram-code-smell-monitor/detectors/tutor-system.json --out evals/promptfoo/voice-stage/release/code-smell/scoped --child-skill .agents/skills/phishingtrainingprogram-code-smell-monitor`.
Per-tool exact argv/exit/duration are retained in `scoped-outcomes.json`, with the scoped invocation in `runner-invocation.json`; raw output remains local and ignored. Other exact commands are in `tool-results-final.json` and `scoped-check-command.txt`.

## Final additional dispositions

- **Preexisting static risk:** `tutor-system/src/services/aiService.ts:1444`, `getAIConfigChangeHistory`, reads all `ai_assistant_config_logs` for a room without a limit. The identical query is present in the base Git object. No changed caller or observed query-volume evidence makes this a voice-stage regression. Future owner-history work can add keyset pagination; current disposition is preexisting advisory debt.
- **Package-wide behavioral candidates:** 13 candidates reside in unchanged modules; none is attributed to the three changed runtime files. Recovery overlap is a candidate, not an observed duplicate execution.
- **Supplemental tools:** normal and production Knip both completed (exit 1, advisory findings); the scoped comparison is in `knip-scoped.json`. Madge completed (exit 1, inherited cycles). Depcheck exited 255 with oversized/truncated output and is treated as failed/incomplete, not a useful clean result. Exact supplemental commands are in `supplemental-tool-commands.json`.
- **Final coverage:** runner complexity, duplication and described data access covered; dead-code/static-safety/dependency/behavioral coverage partial; runner reachability/coupling unavailable but supplemental Knip/Madge evidence exists; repository-history security failed while explicit changed-code secret checks passed. No missing managed tool remains. The initial Knip/Madge/Depcheck PATH issue can be removed on a future run by exposing the recorded cached binaries or installing those supplemental CLIs in this review's local tool target.
- **No new scans pending.** Overall code-smell status stays incomplete because the recorded gaps remain. Main agent completed final Jest/build/typecheck comparison; release acceptance remains with the release executor.

## Coverage gaps and limits

- **53 eval scripts outside selected package roots:** all receive syntax and code-only secret checks; 52 received the earlier clone scan. Full semantic review of every historical eval script, Python mypy, and eval runtime execution were not performed. Targeted manual review covered transport/resume helpers, production extraction/replay, preparation, typecheck overlay, and current release scripts.
- **Behavioral redundancy:** partial due to unresolved explicit `.ts` imports in shared/Edge modules; no runtime ordering, query count or cost measurement.
- **Architecture:** dependency-cruiser architecture enforcement is off; Madge detects cycles only.
- **Data access:** `ai-api` invocation volume and Supabase RPC bounds are not described by the query API descriptor. Live schema, indexes, table sizes and query plans are unverified. No SQL/Edge runtime artifacts changed in scope.
- **Dependency health:** pending/failed audit and advisory dependency candidates are not a vulnerability clearance.
- **Static safety:** parse checks are not typechecking. Main agent owns full verification. Its supplied results were 177 suites / 1,976 tests passed, build passed, and 427 current vs 428 baseline TypeScript diagnostics with no new diagnostics. The read summary records tsc exit 2: this is baseline-equivalent debt, not a clean typecheck. The completed bounded full rerun after test fixes passed.
- **Deployment verifier:** `release/verify-deployment.cjs:19-29` checks distinctive markers and records fetched hashes; it does not compare the whole bundle against an expected local build or exercise runtime behavior.
- This review uses local `origin/no_sign_up` as explicitly requested; remote-ref freshness was not fetched.
