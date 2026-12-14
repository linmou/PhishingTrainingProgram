---
name: phishingtrainingprogram-code-smell-monitor
description: Repository-specific code smell monitoring for PhishingTrainingProgram. Use for scoped code quality, redundant code or execution, data-access, dependency and architecture smell review in this repository, using its own copied analyzers with this repository's package roots, rule selection and constraints.
metadata:
  generated-by: code-smell-monitor child_skill.py (csm-child/1)
---

# PhishingTrainingProgram code smell monitor

Repository-owned monitor generated and refreshed by the upstream `code-smell-monitor` meta-skill. Edit only the *Manual rules* and *Justified exceptions* sections, or text outside the `csm:begin`/`csm:end` markers; refresh rewrites managed blocks.

<!-- csm:begin managed=workflow -->
## Review workflow

Every review runs this sequence with this skill's own files; it needs no other skill.

1. **Check freshness.** Run the freshness command in *Toolkit*. `fresh` → continue. `stale` → name the affected sections in the report and treat them as provisional; bringing them back in line is a refresh (the `code-smell-monitor` skill's *Refresh* mode), not part of the review. `modified_copies` → report that the copied toolkit was edited locally.
   Then self-check the tools: `python3 .agents/skills/phishingtrainingprogram-code-smell-monitor/scripts/toolchain.py status` (exit 0: every selected tool is installed and verified for its pinned version). Exit 1 → get them installed before any scope command; installing is the `code-smell-monitor` skill's *Install tools* mode, not part of the review. If they cannot be installed, the result is `incomplete` and the report names the missing tools.
2. **Pick the smallest scope** from *Package roots and commands* that covers the change or question; add paths only when the question needs them.
3. **Run the scope command** and read its result `status` with *Toolkit → Result rules*. Local detectors run inside the same command.
4. **Interpret** findings with *Rule selection*, *Architecture and data-access constraints*, *Manual rules* and `.agents/skills/phishingtrainingprogram-code-smell-monitor/references/review-workflow.md`. Findings matching *Justified exceptions* are reported as `excepted`.
5. **Report** in the run's `code_smell_report.md`: status, scope, commands, findings with evidence labels, excepted findings, and every *Coverage gaps* entry that touches the scope.

**Done when** each reported finding cites a location and evidence label, and the report states the status, freshness and coverage gaps for the reviewed scope.
<!-- csm:end managed=workflow -->

<!-- csm:begin managed=toolkit -->
## Toolkit

This skill is self-contained. `.agents/skills/phishingtrainingprogram-code-smell-monitor/scripts/` holds its analyzers and `.agents/skills/phishingtrainingprogram-code-smell-monitor/references/` its interpretation guides, copied from `code-smell-monitor` contract `1.3.0`; `provenance.json` records their hashes. Put project-specific logic in `detectors/`, not in the copies. Run everything from the repository root.

Freshness (exit 0 fresh, 1 stale):

```bash
python3 .agents/skills/phishingtrainingprogram-code-smell-monitor/scripts/monitor_freshness.py --repo . --child .agents/skills/phishingtrainingprogram-code-smell-monitor
```

Requirements: Python 3.10+; Node.js with `typescript` resolvable from the package for the JS/TS adapters; the catalog tools in *Toolchain and coverage*, installed into this skill's `.tools/` folder; the repository's own or SARIF analyzers where commands use them. Missing tools are reported as unavailable coverage.

Result rules (status: first match wins):

- changed_only replaces scope; architecture_only implies architecture; requirements requires architecture.
- Status is the first match in order: error (exit 2, invalid request or failed requirement interpretation; no result is trustworthy), blocking_violations (architecture.enforced_violations > 0), incomplete (coverage.complete is false, or architecture requested and not covered), complete otherwise.
- Only explicitly configured error rules count as enforced violations; cycles and high fan-in/out are review candidates.
- A local detector that is missing, fails, times out or reports partial makes its categories partial and the status incomplete; an unreadable or invalid local_detectors manifest is error.
- fail_on_tool_error only changes exit_code; derive status from the rules, never from the exit code alone.
- incomplete is partial evidence: absence of findings is not evidence of a clean scope; complete may still have findings.
- out_dir and coverage are absent only on error before analysis.
- With install missing the skill may install monitor tools into the user's Python environment; it never installs project dependencies or edits source files.
- Compare two runs only when they used the same request; callers never edit the report directory.
<!-- csm:end managed=toolkit -->

<!-- csm:begin managed=packages -->
## Package roots and commands

Run from the repository root. Keep a command's flags unchanged when comparing runs and add a suffix to `--out` for a before/after pair.

| package root | scope | purpose | command |
|---|---|---|---|
| `tutor-system` | services | Supabase PostgREST and assessment-api gateway data access layer | `python3 .agents/skills/phishingtrainingprogram-code-smell-monitor/scripts/code_smell_monitor.py --repo tutor-system --scope src/services --install never --local-detectors .agents/skills/phishingtrainingprogram-code-smell-monitor/detectors/tutor-system.json --out .code-smell-monitor/tutor-system-services --child-skill .agents/skills/phishingtrainingprogram-code-smell-monitor` |
| `tutor-system` | room-state | room join, realtime reconciliation, feedback cache and learning-progress refresh | `python3 .agents/skills/phishingtrainingprogram-code-smell-monitor/scripts/code_smell_monitor.py --repo tutor-system --scope src/contexts src/hooks --install never --local-detectors .agents/skills/phishingtrainingprogram-code-smell-monitor/detectors/tutor-system.json --out .code-smell-monitor/tutor-system-room-state --child-skill .agents/skills/phishingtrainingprogram-code-smell-monitor` |
| `tutor-system` | pages | page-load entrypoints (StudentView, TutorView, RoomPagePost, ObserverView) | `python3 .agents/skills/phishingtrainingprogram-code-smell-monitor/scripts/code_smell_monitor.py --repo tutor-system --scope src/pages --install never --local-detectors .agents/skills/phishingtrainingprogram-code-smell-monitor/detectors/tutor-system.json --out .code-smell-monitor/tutor-system-pages --child-skill .agents/skills/phishingtrainingprogram-code-smell-monitor` |
| `tutor-system` | components | React UI components | `python3 .agents/skills/phishingtrainingprogram-code-smell-monitor/scripts/code_smell_monitor.py --repo tutor-system --scope src/components --install never --local-detectors .agents/skills/phishingtrainingprogram-code-smell-monitor/detectors/tutor-system.json --out .code-smell-monitor/tutor-system-components --child-skill .agents/skills/phishingtrainingprogram-code-smell-monitor` |
| `tutor-system` | edge-functions | Deno Edge Functions behind the trusted gateway (assessment-api, ai-api) | `python3 .agents/skills/phishingtrainingprogram-code-smell-monitor/scripts/code_smell_monitor.py --repo tutor-system --scope supabase/functions --install never --local-detectors .agents/skills/phishingtrainingprogram-code-smell-monitor/detectors/tutor-system.json --out .code-smell-monitor/tutor-system-edge-functions --child-skill .agents/skills/phishingtrainingprogram-code-smell-monitor` |
| `tutor-system` | database | PostgreSQL migration artifacts: schema, RLS policies and RPCs | `python3 .agents/skills/phishingtrainingprogram-code-smell-monitor/scripts/code_smell_monitor.py --repo tutor-system --scope supabase/archived_migrations supabase/migration-components --install never --local-detectors .agents/skills/phishingtrainingprogram-code-smell-monitor/detectors/tutor-system.json --out .code-smell-monitor/tutor-system-database --child-skill .agents/skills/phishingtrainingprogram-code-smell-monitor` |
| `tutor-system/functions` | cloud-functions | Firebase Cloud Functions | `python3 .agents/skills/phishingtrainingprogram-code-smell-monitor/scripts/code_smell_monitor.py --repo tutor-system/functions --scope src --install never --local-detectors .agents/skills/phishingtrainingprogram-code-smell-monitor/detectors/tutor-system-functions.json --out .code-smell-monitor/tutor-system-functions-cloud-functions --child-skill .agents/skills/phishingtrainingprogram-code-smell-monitor` |
| `evals/web` | eval-web | evaluation web harness | `python3 .agents/skills/phishingtrainingprogram-code-smell-monitor/scripts/code_smell_monitor.py --repo evals/web --scope src --install never --local-detectors .agents/skills/phishingtrainingprogram-code-smell-monitor/detectors/evals-web.json --out .code-smell-monitor/evals-web-eval-web --child-skill .agents/skills/phishingtrainingprogram-code-smell-monitor` |

Setup and existing checks:

- `tutor-system`: `npm ci` (project dependencies; run only when allowed)
- `tutor-system`: existing check `npm run test:tasks`
- `tutor-system`: existing check `npm run build`
- `tutor-system/functions`: existing check `npm run build`
- `evals/web`: existing check `npm test`
<!-- csm:end managed=packages -->

<!-- csm:begin managed=toolchain -->
## Toolchain and coverage

Each package is split into parts: frameworks from the detector catalog, or plain languages. Every part and review area has a selected tool or a recorded gap (`gap`, see *Coverage gaps*); `n/a` areas do not apply to that kind of part, and `not applicable` cells were judged empty for this repository. A tool runs only on the scope files of the parts it was selected for.

| package | part | files | complexity | duplication | dead_code | static_safety | security | dependency_health | coupling | data_access | behavioral_redundancy |
|---|---|---|---|---|---|---|---|---|---|---|---|
| `tutor-system` | supabase-edge-functions (supabase-js) | 3 | lizard | js-jscpd | deno-lint | deno-check, deno-lint | gitleaks | gap | deno-cycles | data-access-descriptors | js-behavioral-redundancy |
| `tutor-system` | postgres-sql | 97 | sql-complexity | jscpd | n/a | squawk | gitleaks | n/a | n/a | awaiting decision | n/a |
| `tutor-system` | react (supabase-js) | 160 | js-eslint | js-jscpd | js-eslint, js-knip | js-eslint, js-tsc | gitleaks | js-depcheck, js-knip | js-madge | data-access-descriptors | js-behavioral-redundancy |
| `tutor-system/functions` | firebase-functions (firestore) | 2 | js-eslint | js-jscpd | js-eslint, js-knip | js-eslint, js-tsc | gitleaks | js-depcheck, js-knip | js-madge | ast-grep-firestore | js-behavioral-redundancy |
| `evals/web` | javascript | 3 | js-eslint | js-jscpd | js-eslint | js-eslint | gitleaks | js-depcheck | js-madge | not applicable | js-behavioral-redundancy |

Selected tools:

| tool | maturity | source | areas | packages | misses |
|---|---|---|---|---|---|
| `gitleaks` | stable | runner any suite; provision go `github.com/zricethezav/gitleaks/v8@v8.30.1` | security | `evals/web`, `tutor-system`, `tutor-system/functions` | Scans the whole repository working tree, not only the scope. |
| `js-behavioral-redundancy` | stable | runner javascript suite | behavioral_redundancy | `evals/web`, `tutor-system`, `tutor-system/functions` | Call graph stops at unresolved imports; reports partial coverage there. |
| `js-depcheck` | stable | runner javascript suite | dependency_health | `evals/web`, `tutor-system`, `tutor-system/functions` | Dynamic requires and config-only dependencies. |
| `js-eslint` | stable | runner javascript suite | complexity, dead_code, static_safety | `evals/web`, `tutor-system`, `tutor-system/functions` | Uses the package's own ESLint configuration; rules it does not enable are not checked. |
| `js-jscpd` | stable | runner javascript suite | duplication | `evals/web`, `tutor-system`, `tutor-system/functions` | Token-level clones only; renamed or restructured copies are missed. |
| `js-knip` | stable | runner javascript suite | dead_code, dependency_health | `tutor-system`, `tutor-system/functions` | Entry points Knip cannot infer are reported as unused. |
| `js-madge` | stable | runner javascript suite | coupling | `evals/web`, `tutor-system`, `tutor-system/functions` | Import cycles only; fan-in and layer rules need --architecture. |
| `js-tsc` | stable | runner javascript suite | static_safety | `tutor-system`, `tutor-system/functions` | Only files the package tsconfig includes. |
| `data-access-descriptors` | stable | bundled | data_access | `tutor-system` | Only calls described by a query-API descriptor; runtime query counts are not measured. |
| `sql-complexity` | stable | bundled | complexity | `tutor-system` | Only dollar-quoted CREATE FUNCTION/PROCEDURE and DO bodies; old single-quoted bodies, dynamic SQL in EXECUTE strings and view or policy expressions are not measured. |
| `deno-check` | stable | npm `deno@2.9.6` | static_safety | `tutor-system` | Remote imports must be downloadable; unresolved modules make the result partial. |
| `deno-cycles` | stable | npm `deno@2.9.6` | coupling | `tutor-system` | Only import cycles among local modules; dynamic import() with computed specifiers and over-connected (but acyclic) modules are not reported. Remote imports must be downloadable. |
| `deno-lint` | stable | npm `deno@2.9.6` | static_safety, dead_code | `tutor-system` | Deno's recommended rule set only; dead exports across files are not detected. |
| `jscpd` | stable | npm `jscpd@5.4.3` | duplication | `tutor-system` | Token-level clones only; renamed or restructured copies are missed. |
| `lizard` | stable | pip `lizard@1.26.1` | complexity | `tutor-system` | Function-level metrics only; no data-flow or file-level design signals. |
| `squawk` | stable | npm `squawk-cli@2.75.0` | static_safety | `tutor-system` | Migration safety (locks, rewrites, unsafe types); does not judge query cost or PL/pgSQL logic. |
| `ast-grep-firestore` | starter | npm `@ast-grep/cli@0.51.3` | data_access | `tutor-system/functions` | Syntactic match on query-shaped receivers; reads hidden behind helper functions are missed. |

`experimental` and `starter` tools report advisory findings only. The `code-smell-monitor` skill installs the managed tools once per repository and links this skill's git-ignored `.tools/` to that shared install, so every worktree uses it (nothing is added to the repository's own dependencies). Self-check them with:

```bash
python3 .agents/skills/phishingtrainingprogram-code-smell-monitor/scripts/toolchain.py status
```

A tool that is not installed is `unavailable` and one whose fixtures have not passed is `unverified`; neither counts as coverage.

### Decisions for a human

These checks need access the agent must not grant itself (a live database, or edits to test configuration). Reviews never run them, and the matching coverage cells read *awaiting decision* until a person decides. Agents: show each question to the user verbatim; do not answer it, and never ask for or store a credential.

**`postgres-live-query-review` for `tutor-system` (postgres-sql)**

- Question: May reviews connect to a live Postgres database to read query statistics and EXPLAIN plans for the SQL in this part?
- Reads: pg_stat_statements (slowest and most frequent statements, including query text), pg_stat_user_tables (sequential vs index scans) and plain EXPLAIN plans (statements are planned, not executed). No table rows are selected.
- Risks: Needs credentials for a real database; query text in statistics can contain literal values; load is small but not zero. Prefer a local or branch database over production.
- If declined: data_access for this part stays a coverage gap; static SQL tools do not measure query cost.
- To approve, set `decision: approved` and `decided_by`, `decided_on`, `target`, `connection_env` on this `runtime_checks` entry of the spec (`connection_env` is the *name* of an environment variable holding the connection string, never the string itself), then re-render. To decline, set `decision: declined`, `decided_by`, `decided_on` and `reason`.
<!-- csm:end managed=toolchain -->

<!-- csm:begin managed=analyzers -->
## Analyzer configuration

| analyzer | config | package | use |
|---|---|---|---|
| eslint | `tutor-system/package.json` | tutor-system | CRA eslintConfig (react-app, react-app/jest); the bundled runner prefers the package lint script when present |
| tsc | `tutor-system/tsconfig.json` | tutor-system | type checking for static_safety |
| tsc | `tutor-system/functions/tsconfig.json` | tutor-system/functions | type checking for Cloud Functions |
<!-- csm:end managed=analyzers -->

<!-- csm:begin managed=rules -->
## Rule selection

`enabled` rules are reported as findings, `advisory` rules as review candidates, `disabled` rules are not reported. Only `configured` enforcement backed by an analyzer configuration may block; everything else is advisory.

| id | category | selection | enforcement | reason | evidence |
|---|---|---|---|---|---|
| lint | static_safety | enabled | configured | The CRA ESLint configuration is the repository's declared lint policy | tutor-system/package.json:58-63, tutor-system/AGENTS.md |
| unbounded-read | data_access | advisory | advisory | Recovery and history reads are expected to be bounded; unbounded PostgREST reads on page-load paths are review candidates | _bmad-output/initiative-platform-baseline/architecture-tutor-platform/architecture-tutor-platform.md:130 |
| per-item-requests | data_access | advisory | advisory | Feedback reads are batched by contract; per-item PostgREST or gateway requests in collection loops contradict that pattern | tutor-system/docs/message-feedback-loading.md:9 |
| client-side-narrowing | data_access | advisory | advisory | Reads should be scoped to the room/learner on the server; filters are selection, not authorization | _bmad-output/initiative-platform-baseline/architecture-tutor-platform/architecture-tutor-platform.md:131 |
| loop-read | data_access | advisory | advisory | Paged full scans exist by design in reconciliation and in the owner's learning-progress export; each other paging loop needs a stated reason to read every row | tutor-system/docs/RoomContext.md:73, tutor-system/docs/RoomContext.md:213 |
| dead-code | dead_code | advisory | advisory | CRA routing, BDD step definitions and Edge Function entrypoints hide callers from Knip | AGENTS.md |
| secrets | security | enabled | advisory | A checked-in tutor-system/.env targets production; secret scanning must stay covered | AGENTS.md |
<!-- csm:end managed=rules -->

<!-- csm:begin managed=constraints -->
## Architecture and data-access constraints

Constraints come from repository sources with the authority recorded here. Inferred intent stays advisory.

| id | statement | sources | authority | enforcement | applies to | conflicts |
|---|---|---|---|---|---|---|
| bounded-history-reads | Server tables are the source of truth; join and recovery reconcile with bounded history reads ordered by message id, and every path merges by message id. | _bmad-output/initiative-platform-baseline/architecture-tutor-platform/architecture-tutor-platform.md:130 | Architecture spine, status final, updated 2026-12-12 (row wording unchanged); Consistency Conventions row (untagged) | advisory | tutor-system/src/contexts, tutor-system/src/services | — |
| learning-progress-refresh | Learning-progress refresh scopes reads to the room/learner, coalesces bursts, serializes reads, discards obsolete responses and never retries mutations. | _bmad-output/initiative-platform-baseline/architecture-tutor-platform/architecture-tutor-platform.md:131 | Architecture spine, status final; Consistency Conventions row | advisory | tutor-system/src/hooks | — |
| message-reconciliation-scan | roomMessageSync reads at most 100 rows per request with an id keyset and intentionally scans the entire persisted history, because no trusted mutation cursor exists. | tutor-system/docs/RoomContext.md:73 | Component documentation listed in tutor-system/docs/README.md; describes current behavior | advisory | tutor-system/src/contexts/roomMessageSync.ts | — |
| export-progress-history-reads | The phishing room owner's export reads active checklists and items with direct pages until an empty page, and reads evidence through the assessment-api gateway once per active transfer_v1 checklist; any read failure makes the history unavailable with no partial rows. | tutor-system/docs/RoomContext.md:213 | Component documentation listed in tutor-system/docs/README.md; updated 2026-12-13 for the visual HTML export (PR #153); describes current behavior | advisory | tutor-system/src/services/checklistService.ts | The per-item-requests rule treats per-item gateway requests in a loop as a candidate; this one gateway read per active checklist is documented behavior, so report it as excepted by this constraint, not as a violation |
| private-provenance-owner-read | AI generation provenance lives in the private schema; the room owner reads it only through get_room_generation_provenance_v1, never from a public table. | _bmad-output/initiative-platform-baseline/architecture-tutor-platform/architecture-tutor-platform.md:107 | Architecture spine, status final, updated 2026-12-12; AD-12 [TARGET], realized for generation provenance (#148, PR #150) | advisory | tutor-system/src/contexts/useRoomMembership.ts | — |
| feedback-read-contract | Feedback reads filter by room and at most 100 message IDs, run at most three batches concurrently, and page by feedback row id in groups of 1,000. | tutor-system/docs/message-feedback-loading.md:9 | Component documentation, updated 2026-10-24 (source baseline 7762cbb) | advisory | tutor-system/src/services/supabase.ts, tutor-system/src/hooks | — |
| read-path-scaling | Quantify full-history polling and move to incremental cursor/bootstrap reads with capped page sizes. | tutor-system/docs/scalability-engineering-roadmap.md:3, tutor-system/docs/scalability-engineering-roadmap.md:61 | Proposed roadmap, not implemented (document status line); intent only, never a current violation | advisory | tutor-system/src/contexts, tutor-system/src/services | Current documented behavior (message-reconciliation-scan) still scans full history; the roadmap is the proposed replacement |
<!-- csm:end managed=constraints -->

<!-- csm:begin managed=data-access -->
## Data access

Query APIs:

| name | call shape | bounds | pagination | data-access detector | sources |
|---|---|---|---|---|---|
| supabase | `supabase.from(table).select(...)` | limit, range, single, maybeSingle | range(offset, offset+N-1) loops and an id keyset in roomMessageSync | scripts/data_access.cjs (tutor-system) | tutor-system/src/services/supabase.ts:13 |
| assessment-api | `this.request(operation, payload) → functions.invoke('assessment-api')` | server read contract | server-owned | scripts/data_access.cjs (tutor-system) | tutor-system/src/services/transferAssessmentService.ts:320, tutor-system/src/types/assessmentApi.ts:3 |

Entrypoints whose load paths matter for over-fetching, client-side pagination, N+1 and repeated reads:

| entrypoint | paths | data-access detector | notes |
|---|---|---|---|
| StudentView | tutor-system/src/pages/StudentView.tsx | yes | learner landing: rooms and sessions |
| TutorView | tutor-system/src/pages/TutorView.tsx | yes | tutor dashboard: rooms and learner status |
| RoomPagePost | tutor-system/src/pages/RoomPagePost.tsx | yes | room page |
| Room join | tutor-system/src/contexts/useRoomMembership.ts, tutor-system/src/contexts/roomMessageSync.ts | yes | join, history load and answer lifecycle restore |

Static findings are `static_risk`. Only an existing trace, query log or query plan supports `observed` cost; cite it. Static evidence never establishes how many rows or scans executed.
<!-- csm:end managed=data-access -->

<!-- csm:begin managed=detectors -->
## Local detectors

The `data-access` detector (`scripts/data_access.cjs`) runs on JS/TS ASTs only with the *Data access* query-API descriptors for `tutor-system`; non-test non-JS/TS source files or unmatched descriptors in a reviewed scope are reported as `partial`. It was fixture-tested in `code-smell-monitor` before it was copied.

No project-local detectors.
<!-- csm:end managed=detectors -->

<!-- csm:begin managed=coverage -->
## Coverage gaps and unknowns

Carry every entry touching the reviewed scope into the report.

| area | reason |
|---|---|
| dependency_health (tutor-system / supabase-edge-functions) | Edge Functions import pinned esm.sh URLs; no catalog tool audits them. |
| javascript outside package roots | 250 files in evals, scripts, tests and tools belong to no package manifest; the scope commands do not cover them. |
| typescript outside package roots | 3 files in evals and tests belong to no package manifest. |
| python | 41 files in evals (promptfoo experiment models and scorers) and plan/, plus tutor-system/src/services/test_aiService.py, are outside the selected stacks. |
| architecture graph | dependency-cruiser is not a project dependency; architecture is off. Enable it only where the tool is installed. |
| edge-functions resolution | Deno-style imports used by tutor-system/supabase/functions do not resolve under Node tooling (ESLint, madge, behavioral_redundancy.cjs): URL and npm: specifiers, and relative imports with an explicit .ts extension, including those in shared tutor-system/src files the functions import. deno lint and deno check cover these files instead; behavioral redundancy across them stays partial. |
| ai-api invocations | supabase.functions.invoke('ai-api') calls in aiService.ts are not described as a query API; AI request volume is out of scope. |
| supabase rpc reads | supabase.rpc(...) reads, such as get_room_generation_provenance_v1 on room join (tutor-system/src/contexts/useRoomMembership.ts:306), are not described as a query API; the data-access detector does not analyse them, so their bounds rest on the database functions. |

Unknowns:

- No trace, query log or query plan is checked in; every data-access finding stays static_risk. The message-feedback benchmark counts client requests against a simulated network, not database cost.
- The live schema is authoritative over migrations (AGENTS.md); table sizes and indexes are unknown to static review.

Not applicable (the area has nothing to review in that part; report it as not applicable, not as a gap):

| package | part | area | reason |
|---|---|---|---|
| evals/web | javascript | data_access | The eval web harness (evals/web/src) has no database or query-API client to analyse. |
<!-- csm:end managed=coverage -->

<!-- csm:begin manual=manual-rules -->
## Manual rules

Rules maintained by people. Refresh never rewrites this section.

| id | rule | scope | reason | owner |
|---|---|---|---|---|
<!-- csm:end manual=manual-rules -->

<!-- csm:begin manual=exceptions -->
## Justified exceptions

Accepted findings that reviews report as `excepted`, not as new issues. Refresh never rewrites this section.

| id | location | finding or rule | justification | owner | review by |
|---|---|---|---|---|---|
<!-- csm:end manual=exceptions -->

<!-- csm:begin managed=provenance -->
## Provenance

Generated by `code-smell-monitor child_skill.py` (csm-child/1) from `code-smell-monitor` contract `1.3.0`. `provenance.json` holds the spec, input fingerprints, block hashes and copied-file hashes that the freshness check compares.

Fingerprinted inputs (16): `AGENTS.md`, `_bmad-output/initiative-platform-baseline/architecture-tutor-platform/architecture-tutor-platform.md`, `evals/web/package.json`, `tutor-system/AGENTS.md`, `tutor-system/deno.json`, `tutor-system/docs/RoomContext.md`, `tutor-system/docs/message-feedback-loading.md`, `tutor-system/docs/scalability-engineering-roadmap.md`, `tutor-system/functions/package.json`, `tutor-system/functions/tsconfig.json`, `tutor-system/package-lock.json`, `tutor-system/package.json`, `tutor-system/src/services/supabase.ts`, `tutor-system/src/services/transferAssessmentService.ts`, `tutor-system/src/types/assessmentApi.ts`, `tutor-system/tsconfig.json`
<!-- csm:end managed=provenance -->
