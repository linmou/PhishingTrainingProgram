# Layer A replay

Intent: reproduce the current production tutor/classifier judgment paths on fixed November dialogue, retaining enough evidence to audit each request and transition.

Updated: 2026-12-07. Implementation source baseline: `874c9e08`; exact source SHA-256s are recorded in each frozen snapshot.

## Running

Run from this experiment directory. The normal dependency location is `tutor-system/node_modules`, as required by the existing product adapter. The endpoint and credentials come from `tutor-system/.env` (`OAI_BASE_URL`, `OAI_API_KEY`, with the runner's existing environment overrides). Both models must be explicit in the arm.

```sh
rtk node replay.cjs freeze --arm arms/baseline.json --out raw/runs/baseline-r1/frozen.json
rtk node replay.cjs run --frozen raw/runs/baseline-r1/frozen.json --reps 3 --num-workers 4
rtk node replay.cjs report --run raw/runs/baseline-r1
```

`freeze --rooms <id,...>` narrows the arm's title-prefix scope. It refuses an existing frozen file. The baseline arm contains the exact requested Location Sharing 2026-11-18, Movie Meetup 2026-11-17, and Account Security 2026-11-17 curriculum lists; all matching rooms receive those lists in both their prompt configuration and checklist inputs.

Workers process room/repetition jobs independently. Each classifier judgment launches three trials, so N room workers can issue up to 3N concurrent provider requests. Completed room/repetition files are skipped, including executions with recorded errors. Use a new run ID to retry an unsuccessful execution. Changes to source files, input export, frozen settings, or repetition count invalidate resume. Freeze and evidence files belong under `raw/`.

The current checkout's `node_modules` symlink has a missing target. For this verification session only, cached TypeScript 4.9.5 and dotenv 10.0.0 were unpacked under `raw/runtime/node_modules/`. Prefix Node invocations with `--require ./raw/runtime/preload.cjs` to use that local dependency mapping. These ignored runtime files contain no application changes.

## Production contracts

The harness imports the existing TS loader and `runner.call`. It uses the existing analyzer evaluation loader to execute the unchanged Edge handler with injected provider and RPC dependencies. TypeScript AST selection loads the production context function and TutorSuggestionService declarations with local data readers and provider I/O injected; their history formatting, tutor parsing, and retry code execute directly.

| Call | Model | Temperature | max_tokens | Thinking | Response format | Attempts |
| --- | --- | --- | --- | --- | --- | --- |
| Classifier | arm.classifier_model | 0 | 2400 | false | json_object | 3 parallel trials; at most 2 attempts per trial, retry only AI_OUTPUT_INVALID |
| Tutor | arm.tutor_model | 0.3 | 600 | false | json_object | At most 2 attempts; retry only production tutor format errors, including truncation |

Classifier settings and trial/attempt counts are read from `assessment-api/index.ts` (lines 320–341). Its validation, transition eligibility filter, majority vote, and failed-trial behavior are executed by the imported handler (lines 375–440). Tutor settings come from `aiService.ts` (lines 68–77); its generation and repair loop is executed from lines 695–731. Progress formatting follows `aiService.ts` line 915, and the full context follows `simplifiedAIContext.ts` line 33. Classifier history reconstruction follows the context SQL in `supabase/migration-components/20261115_combined/issue96_tracking.sql` (lines 109–150).

Transport uses one attempt with a 90-second timeout through the shared runner. This evaluation timeout bounds offline execution; the classifier Edge fetch itself has no explicit timeout. No sampling seed is supplied by either production path.

## Evidence and metrics

`frozen.json` contains settings, endpoint (no credential), arm and KP hashes, input export hash, source hashes, the Edge loader snapshot, and all output-independent room inputs. Each `rep<k>/<room_id>.json` contains full requests, provider envelopes, raw HTTP responses/attempts, parsed classifier events, handler audit records, tutor decisions, before/after state, errors, and execution timestamps. The source/input hashes are checked again when running and reporting.

`results/<run_id>-summary.json` contains identifiers and aggregate metrics only. `raw/runs/<run_id>/decisions.json` contains the per-decision learner text, production reference, replay decision, and replayed KP states. D1 counts open-KP/consolidation pairs; failed classifier chains make D1 unevaluable rather than giving them a passing zero. Instruction fidelity uses all production decision points as its denominator; missing parents count as errors. Consolidation metrics include both binary agreement at all points and recall specifically at production consolidation points. The 70% recall gate stays incomplete when evidence is missing or invalid.

Gold metrics are not scored. An optional `report --gold raw/<file>.json` joins `{"rooms":{"<room_id>":{"<learner_message_id>":{"<meaning_unit_id>":<label>}}}}` through `goldAt`; the gold hash is reported and the joined units remain in raw decision evidence. A later unit scorer can consume that join without rerunning the LLMs.

## Reconstruction limits

- Canonical replay items use deterministic synthetic IDs in KP order, priority `important`, and pending/none state. This is a curriculum-normalized baseline rather than a byte-identical replay of November checklist identities. Production checklist updates and assessment-driven transitions are excluded from propagated state.
- The export does not include the users.display_name join used by the classifier context RPC. Its unavailable speaker names remain null; persona names and setup speaker names are retained.
- Historical room guard mutations are unavailable. Prior guard mode comes from the last delivered non-persona tutor turn; it is unknown before the first such turn. The room's final guard state is not used for earlier turns.
- Historical assessment readiness RPC responses are unavailable. Tutor contexts requiring that RPC are recorded as unavailable, without fabricated readiness. All learner messages, including assessment answers, are classified as requested; the live context RPC would exclude assessment answers and can skip legacy/already-processed messages or defer Guard messages.
- Dialogue ends at the parent message, as specified for Layer A, even if feedback was created later. Actual historical delivered tutor turns and eligible saved model metadata stay in history. Generated replay tutor responses do not change that history. Historical Quick Adjust overrides or earlier prompt versions cannot be recovered from a final configuration snapshot.

## Verification record

Offline command:

```sh
rtk node --require ./raw/runtime/preload.cjs --test replay.test.cjs
```

Observed result: 9 tests, 9 passed, 0 failed (2.224 seconds). The suite covers manually assembled byte comparisons for both request bodies, canonical KP replacement and hash, independent state propagation, majority vote, classifier/tutor repairs, transport failures, missing parents, empty decision sets, resume, frozen corruption, and exact curriculum provenance. The test fixtures and reports stay under `raw/test-replay-*`.

One-room real endpoint smoke (five learner messages, five production decisions):

```sh
rtk node --require ./raw/runtime/preload.cjs replay.cjs freeze --arm arms/baseline.json --out raw/runs/smoke-baseline-20261207-final/frozen.json --rooms dd8a8dcd-0c1c-40dc-8343-f214d612ef05
rtk node --require ./raw/runtime/preload.cjs replay.cjs run --frozen raw/runs/smoke-baseline-20261207-final/frozen.json --reps 1 --num-workers 1
rtk node --require ./raw/runtime/preload.cjs replay.cjs report --run raw/runs/smoke-baseline-20261207-final
```

The real provider call is blocked by this execution environment: `getaddrinfo ENOTFOUND dashscope-intl.aliyuncs.com`. Direct curl and the connected Node runtime confirm unavailable DNS; DNS resolve4 returns ECONNREFUSED. This is an unsuccessful smoke, not model-fidelity evidence. Its raw requests and transport errors are retained and its summary is `results/smoke-baseline-20261207-final-summary.json`. Resume skips the completed error record; a successful real smoke requires restored endpoint access and a fresh run ID.

Frozen fingerprint: `4aaebda32c5cb7af40213b93d9b379d9ca04885856155db2430cadcc73a2b800`. The run attempted 15 classifier and 5 tutor calls with `qwen3.8-flash`; all failed DNS resolution. The summary records 0/5 generated decisions, 5 unevaluable D1 decisions, and an incomplete fidelity gate. A second run of the same command reported `jobs: 1, skipped: 1`, confirming resume against the saved room file.
