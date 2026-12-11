# KP v3 × prompt alignment: 2×2 build

Intent: make the owner-approved task and evidence rules testable through a frozen, auditable closed-loop experiment.

Updated: 2026-12-10. Round-1 source baseline: `978cda3e336bc857df12c46b1c9418afe5b2a21e`; round-2 build baseline: `59ec102a62966b383ec9557d7a277edd1eb3499b`; loop-2 build baseline: `c031085ddc8e03fbc598b21da327b17056276972`. Each run freezes its actual source hashes. Loop-2 v3.2 empirical calibration awaits relabeled gold and provider execution.

## Round 2: gate, hybrid routing and quorum repair

Intent: isolate three proposed repairs to the round-1 v3 tutor/classifier disagreement.

| Arm | Prompt | Classifier | Wrap-up gate | Quorum |
| --- | --- | --- | --- | --- |
| r2-al-gate | aligned | qwen, three votes | on | strict |
| r2-cur-gate | current | qwen, three votes | on | strict |
| r2-al-hybrid | aligned | Jev bands, qwen for deferred KPs | off | strict |
| r2-al-quorum | aligned | qwen, three votes | off | repair |

All use v3, three scenarios, five personas, three repetitions and the 14-turn cap. Missing switches retain round-1 behavior. Freeze records the arm switches, transformed classifier adapter, gate instructions, threshold artifact and source hashes; sessions repeat the switch and artifact identities. New simulator repetition seeds are `2026121100`, `2026121200`, `2026121300`, with the turn index added to each request. Round 1 sent no seed. Serialization is tested with mocked fetch; provider seed support is not live-verified.

`round2.cjs` reuses the production request builders, validators, format repairs, majority selector and reducer. Gate-on adds each KP's latest state, its explicit Observation/Understanding/Behavior explanation clauses when present, and the latest classifier explanation. **Only KP-level state exists in the classifier contract.** Clauses are shown as evidence notes; no independent task-completion boolean is invented. Missing clauses remain explicitly KP-level. Each rejected consolidation records `gate_blocked`, the named open KPs, the exact appended instruction and the rejected response. At most two regenerated candidates are requested. A third blocked consolidation remains visible but is recorded as a continuation; it does not end the session or count as an accepted consolidation in scoring. Its raw completion claim remains available for tutor-claim accuracy.

Exact gate instructions, also frozen in [gate.json](prompts/gate.json) and [owner-review.diff](prompts/owner-review.diff):

> CLASSIFIER PROGRESS: The following records are the classifier's latest per-KP states and explanation clauses. Task clauses are evidence notes, not independent task-state judgments. Where no task clause is available, only KP-level state is available; do not infer which task is complete from a partial KP state. Continue teaching the missing meanings in open KPs.

> CONSOLIDATION GATE: Your declared consolidation was blocked because the classifier still records these KPs as open: {open_kps}. Continue teaching one missing meaning in an open KP. Return a new tutor response using the same JSON contract; do not declare consolidation while any listed KP remains open.

Quorum repair accepts exactly two wholly validated members only when their event kinds agree for every scoped item; valid omission means no event. The invalid member and its format repair remain in the audit, with a `quorum_repaired` event. Only output-invalid/truncated failures qualify; transport/auth, scope, state and audit-storage failures retain failure. The unchanged selector still requires two votes out of three. Integration tests verify the persisted analysis payload and reducer, including malformed identity/quote, omissions, disagreement and audit failure.

Hybrid makes one cumulative-state Jev `noul` request per learner turn. It records every KP probability and route: `P >= T_high` adds Covered, `P <= T_low` leaves that KP unchanged, and only intermediate KPs enter the three-vote qwen request. A deferred-qwen failure prevents partial application of Jev decisions. The low band therefore also leaves an already-Covered KP unchanged. Jev uses the common bounded retry journal and concurrency limiter. The exact v3 cumulative evidence instruction is `RULES` in [jev.cjs](jev.cjs); history ends at the assessed message, learner ownership is explicit, and prior evidence persists until contradicted.

Calibration initially verified **248 scored turns from 45 round-1 v3-aligned sessions**. The first request at `2026-12-10T10:35:39.734Z` failed before HTTP with `getaddrinfo ENOTFOUND api.typesafe.ai`. There was one attempted request, zero HTTP responses and zero probabilities. [hybrid-thresholds.json](hybrid-thresholds.json) therefore records `status: blocked`, null thresholds/precision/coverage, requested model `jev-latest`, and hashes of the original manifest, result and call journal. No statistical fallback can be justified without observations. Later in this build, the active round-1 gold files were externally moved to `labels-gold-v3.0/` and `gold-freeze-v3.0.json`; the loader requires the active adjudicated gold and does not substitute those archives.

On a completed calibration, threshold candidates are the observed probabilities plus 0/1. Choose the smallest high threshold and largest low threshold with nonempty-band precision at least .95, inclusive at both boundaries. A band with no qualifying threshold uses .99/.01 and explicitly reports its observed precision/coverage. Overlapping selected bands fail. `calibrate-jev.cjs` hashes inputs and raw responses, checkpoints each call, logs progress and resumes exact completed requests; concurrency defaults to 25 and cannot exceed 50. Once the owner restores active adjudicated gold and an environment with Jev DNS access, start a fresh named calibration batch to preserve this failed attempt:

```sh
rtk proxy node calibrate-jev.cjs --num-workers 25 --calibration-id owner-resume-01
rtk proxy node simulate.cjs freeze --run-id kp-v3-2x2-r2 --arms r2-al-gate,r2-cur-gate,r2-al-hybrid,r2-al-quorum
```

Live hybrid freeze refuses the blocked threshold record. The full build dry run uses clearly marked synthetic `.9/.1` thresholds and mocked transport. Its 180 sessions completed with zero errors, 1,575 mocked calls and **zero HTTP attempts**, verified against every journal. It exercised 270 blocked gate candidates; the hybrid route counts were 90 high, 60 low and 45 qwen. The dedicated quorum test exercises recovery; the full dry run has three valid votes and zero quorum repairs. Tests also cover two regenerations through all 14 turns. [round2-build-verification.json](results/round2-build-verification.json) records 53 experiment tests, 46 inherited JavaScript tests, 23 Python tests, mypy and the exact round-1 metric regression.

The live-run planning range is **4,560–6,334 logical calls** if trajectory lengths match round 1, before format repairs and HTTP retries. Gates can lengthen trajectories, so this is an assumption-based estimate. The 180-session, 14-turn ceiling is 28,350 logical calls including all format repairs, or 170,100 HTTP attempts with six attempts each. Calibration is a separate 248 logical calls on the initially inspected cohort. See [round2-budget-estimate.json](results/round2-budget-estimate.json). Threshold selection on exposed round-1 data is calibration performance, not held-out accuracy; round-2 learner outcomes still require independent gold.

## Design and artifacts

| Arm | Inventory | Tutor and classifier prompts |
| --- | --- | --- |
| v2-current | kp-v2-2026-12-07 | Current tutor; frozen candidate08 classifier |
| v3-current | kp-v3-2026-12-10 | Current tutor; frozen candidate08 classifier |
| v2-aligned | kp-v2-2026-12-07 | Minimal task/evidence alignment patches |
| v3-aligned | kp-v3-2026-12-10 | Minimal task/evidence alignment patches |

Each arm has Location Sharing, Movie Meetup and Account Security × five existing personas × three repetitions: 45 sessions per arm, 180 total. Tutor and three-vote classifier use `qwen3.8-flash`; the simulator uses `deepseek-v4.1-flash`. Stop at the declared consolidation or 14 learner turns, retaining the final visible response for independent action labeling.

The two inventory JSON files contain all seven scenarios and 33 KPs. V2 is an exact versioned copy of the prior `after` text. V3 records the original text, each change and cited rules. `meaning-units-v3.json` preserves 31 legacy unit IDs/texts and extends the common set to 68 units. `kp_outcomes[scenario][v2|v3][kp].all_of[].any_of` expresses required parts and alternatives. Each unit also has both reverse KP mappings.

`prompts/current.json` preserves candidate08 classifier source SHA-256 `5a7596212b168e2a61d431e5b4c5d653b475da1f912d53c141e098b2d3c613fe`, taken from the KP-refinement experiment's frozen bundle `2ba3b0cf88c7a0726ec06ec83d8ed3761102f4b04cc678fd11d0e075e826d976`. `prompts/aligned.json`, `prompts/hashes.json` and [owner-review.diff](prompts/owner-review.diff) make the edits reviewable. The runner verifies the runtime tutor source plus the exact edits against the stored variant hash.

`simulate.cjs` imports Layer B's session loop, production request construction, majority vote, format repair and state transitions. `transport.cjs` adds a global request cap, six bounded attempts on 429/5xx with exponential jitter, and durable per-call journals. `--num-workers` defaults to 200 and caps actual in-flight calls, including each classifier vote. Only one coordinator process should use a run directory. Every HTTP attempt retains request, response, status, delay and timestamps. Interrupted calls have unknown billing and consume an attempt slot. Completed failures remain completed on resume.

`public-posts.json` records the authoritative room descriptions and reviewed image transcriptions with image hashes. All four arms receive identical visible information, including poster names. The movie image says KEW GARDENS CINEMAS while the post says Regal; the house photograph does not prove the posted address. These transcriptions expose visible facts without supplying safety interpretations. They are a common fidelity change from the original text-only Layer B simulator and limit direct numerical comparisons to that older run.

## Measurement and labeling

`score.cjs` reports classifier state accuracy, fixed three-state macro-F1, false/missed Covered and errors; tutor complete/open correctness; per-turn agreement with coverage; and open/unsupported KPs at declared consolidation. Every scheduled session remains in the cohort. Failed outputs are incorrect in the primary denominator. A failure before any learner message contributes one failed opportunity per KP.

The current tutor contract has no structured per-KP claims or selected target. Extraction prefers `decision.kp_claims`, then consolidation (all points claimed complete), then `decision.target_kp` (selected point claimed open). Without those fields, teaching-turn claims are unknown. They remain in the denominator, with claim coverage reported. Reason-text target extraction is a separate Layer B intent proxy, not an explicit mastery claim. Thus the current build measures consolidation correctness fully but cannot identify all per-turn tutor judgments. No new output contract is added to the alignment intervention.

The scorer retains Layer B coverage, turn counts, premature/missed consolidation, question-target annotations and reason-target proxies. Both expanded-unit coverage and original-unit coverage are reported. Explicit task groups replace the older blanket AND/OR sensitivity definitions. Matched scenario/persona/repetition bootstrap resamples within scenario/persona strata (10,000 resamples), including pairwise differences, both main effects and interaction. Repetition indices pair independent generated trajectories, not identical conversations.

The standard scoring command also runs `legacy_metrics.py`, which imports the unchanged Layer B `score_sim.py` and reuses its session scoring and aggregation. `results/scores-legacy-metrics.json` projects the same adjudicated labels onto the original 31 units and preserves the old AND/OR formulas. This companion is historical sensitivity only: its baseline KP mapping is not either experimental inventory's completion rule, and its conditional classifier denominator differs from the primary failure-inclusive measure.

`labeling.cjs` exports shuffled opaque transcripts and templates for two blind labelers, reuses the existing merge validation/comparison, and freezes fully adjudicated gold with source hashes. Give labelers only `blind/` and their templates. Keep `blind-key.json`, arms, version mappings and provider receipts private from labelers. Apply the same [v3 evidence guide](gold-labeling-guide-v3.md) to every arm: learner echo counts; bare agreement does not; one alternative suffices; all required parts must be demonstrated. Contradictions revoke earlier unit evidence. Label the final visible action independently; preserving its text alone does not establish visible closure.

## Commands

Run from this experiment directory. The zero-cost verification command is:

```sh
rtk proxy node simulate.cjs dry-run --run-id build-dry-run-final --num-workers 200
rtk proxy node labeling.cjs export raw/sim/build-dry-run-final
rtk proxy node audit_sim.cjs raw/sim/build-dry-run-final
```

The dry run installs a network tripwire and injects fabricated outputs into the same production adapters. Its 180 sessions test execution, not semantic accuracy.

For a separately authorized live experiment, freeze once and run/resume the same ID:

```sh
rtk proxy node simulate.cjs freeze --run-id kp-v3-2x2-r1
rtk proxy node simulate.cjs run --run-id kp-v3-2x2-r1 --num-workers 200 --live true
rtk proxy node labeling.cjs export raw/sim/kp-v3-2x2-r1
rtk proxy node audit_sim.cjs raw/sim/kp-v3-2x2-r1
```

Provider settings use the existing `OAI_API_KEY` / `OAI_BASE_URL` configuration documented in `tutor-system/.env.example`. Freeze hashes the local production export, cases in the `kp-refinement-effect` worktree, public images, prompts, inventories and runtime dependencies. These local inputs must exist. Changes require a fresh run ID.

After independent labels are saved under `labels-A/` and `labels-B/`, compare, adjudicate and score:

```sh
rtk proxy node labeling.cjs compare raw/sim/kp-v3-2x2-r1
rtk proxy node labeling.cjs finalize raw/sim/kp-v3-2x2-r1
rtk proxy node score.cjs raw/sim/kp-v3-2x2-r1 results/scores.json
rtk proxy node report_sim.cjs raw/sim/kp-v3-2x2-r1 results/scores.json results/report.md
```

`adjudication.json` must cover every disagreement; an empty array is appropriate only if there are none. Record labeler identity, version, timestamps and adjudicator in `labeling-provenance.json`.

AutoSciLab uses [environment.json](autoscilab/environment.json) and `autoscilab/oracle.cjs`, which reads completed adjudicated scores. Extra repetitions are queued as inert requests, never silently executed. An arm-only extension is descriptive until comparison strata match. The environment validation command is:

```sh
rtk proxy /Users/admin/anaconda3/bin/python3 /Users/admin/.claude/skills/autoscilab/scripts/autoscilab_engine.py validate-env --spec-file autoscilab/environment.json
```

## Budget and verification

[budget-estimate.json](budget-estimate.json) records actual Layer B usage: 180 sessions, 906 learner turns, 4,568 calls, 11,041,531 input tokens and 571,203 output tokens. A 45-session arm therefore plans for about 1,142 calls, 2,760,383 input tokens and 142,801 output tokens. The historical run had 27 failed sessions, so a successful run may last longer. Prompt changes also affect token counts. No dollar cost is asserted without provider pricing.

At the 14-turn cap, one arm permits 3,150 ordinary calls; format repairs can raise this to 5,670 logical calls and six transport attempts to 34,020 HTTP attempts. These are ceilings, not expected use. The owner should choose a monetary budget before execution; the request cap controls concurrency, not total spending.

Focused tests cover arm requests/hashes, unit outcomes, retry/resume, concurrent vote repair ordering, retained failures, claim extraction, fabricated-gold scoring and blind adjudication. The original Layer B JavaScript and Python tests remain applicable. See [build-verification.json](build-verification.json) for exact final counts, commands and dry-run evidence. No model accuracy is measured by mocked tests.

## Owner decisions and limitations

Review the KP edits and task mappings, especially preserved multi-part requirements and conditional help plans. Nintendo KP5 contains only Behavior; Contact knowledge remains Understanding. Choose independent labelers/adjudicator and calibrate evidence before the live run. Approve a budget using current provider prices. Decide whether a later output-contract experiment should expose structured per-KP tutor judgments; this build leaves unknown claims explicit. Synthetic personas and three scenarios do not establish real-learner benefit or broad production acceptance.

Runtime tooling: simulation, transport, scoring and legacy Python bridge, labeling, audit/report and oracle scripts. Required evidence: inventories, mappings, prompt patches, preregistration, budget and build verification. `*.test.cjs` files are mocked verification. Raw sessions, journals, label files and temporary fixtures remain local under ignored `raw/` or the system temporary directory.

## Loop 2: v3.2 build and offline verification

Intent: implement the second-loop preregistration under owner decision 7, with reproducible historical scoring and a separate v3.2 measurement standard.

Changed factors: (1) `meaning-units-v3.2.json` groups all mapped units of each task into one `any_of` group, keeping one required `all_of` group per Observation, Understanding or Behavior task; (2) `prompts/aligned-v32.json` changes tutor and classifier evidence rules and examples; (3) `jev.cjs` selects `RULES_V32` by `jev_rules`; (4) classifier engine is qwen, Jev-only, or hybrid; (5) failed-member retry and gate fallback are enabled in each candidate. All 26 v2/v3 KP mappings in the three experimental scenarios are covered. The seven-scenario authoring inventories are not expanded into new evaluation scenarios.

Every changed sentence and removed example is in the appended v3.2 section of [owner-review.diff](prompts/owner-review.diff). Exact Jev text is exported as `RULES_V32`; `RULES` remains the historical text. The four owner anchors appear in both aligned prompts and the Jev question. Learner ownership, echo credit, task boundaries and the bare-agreement rule remain explicit. Legacy prompt files remain reproducible.

`score.cjs RUN OUTPUT --standard v3.2` selects the new mapping and records the standard and mapping hash. Its default is v3.1. [loop2-v31-identity.json](results/loop2-v31-identity.json) records reproduction of r1/r2/r3/confirmation, including 10,000 bootstrap resamples. New score files add `standard` and update `scoring_source_sha256`; all remaining serialized bytes are compared against the archived scores. Whole output files therefore differ in those two provenance fields. The old files themselves remain unchanged. Confirmation reproduction reads `labels-gold-v3.1` with `gold-freeze-v3.1.json`.

The three `l2-*` candidates share v3 KPs, aligned-v32 prompts, gate on, strict three-member quorum, `vote_retry: on` and `tutor_gate_fallback: on`. A failed format repair gets one fresh original-request call for that member before quorum logic; each attempt records member identity and retry status. The optional existing quorum-repair switch composes after that retry. `c2-v2-current` copies the prior confirmation baseline factors. `c2-l2-qwen-v32`, `c2-l2-jev-v32` and `c2-l2-hybrid-v32` are selection placeholders, not a chosen winner.

Jev-only makes one request per learner turn for all KPs and records every probability. State is Covered at `P >= T_cov`, Partial at `T_part <= P < T_cov`, and Pending below `T_part`. The event reducer derives the canonical state pair through the existing production transition function from its canonical pending pair, allowing cumulative upward and downward revisions. The hybrid uses the same calibrated thresholds: high becomes Covered, low becomes Pending, and the middle band goes to the three qwen votes. This v3.2 low-band reset is a changed factor from the historical hybrid, whose low band left prior state unchanged.

Fallback after a gate block retains the raw provider attempts and emits a separate `tutor_gate_fallback` event plus a visible scaffolding response. It names the first open KP and an explicitly missing task when classifier explanation clauses supply one, or the sole configured task. A whole-KP Jev probability cannot reveal which of several tasks is missing: in that case the fixed continuation names the configured tasks and asks which remains to be explained, recording `task_resolution: unknown_from_kp_state`. This is a limitation of the available task evidence. The fallback does not substitute for malformed JSON, transport failures, or valid Guard replies.

### Calibration and call budget

`calibrate-jev-v32.cjs` defaults to `kp-v3-2x2-confirm`, `c-al-gate`, `labels-gold` and `gold-freeze.json`. It requires frozen v3.2 guide/gold provenance. This development dataset contains 45 sessions and 344 learner turns; all turns, including failed qwen classifications, enter calibration. Zero-learner failures have no Jev request and are counted separately. Requests, gold/baseline state pairs, source hashes, responses and resumable per-call journals live under `raw/calibration-jev-v32/`.

The offline sweep enumerates every threshold pair from observed probabilities plus 0 and 1, with `0 <= T_part <= T_cov <= 1`. This covers every attainable three-state partition. It jointly maximizes KP-state accuracy subject to false-Covered count no greater than the original c-al-gate predictions on the same rows; ties choose higher T_cov, then higher T_part. Full sweep rows are written into `jev-thresholds-v32.json`. An infeasible constraint stays blocked. These are development estimates, not held-out accuracy. The checked-in placeholder is blocked until real calibration is complete; dry runs use explicitly marked synthetic thresholds.

Call estimates below use the observed 344 development turns per 45-session arm. `d` is the fraction of turns with at least one middle-band KP. Estimates exclude format repairs, gate regenerations and transport retries.

| Arm | Ordinary calls per turn | At 344 turns | At 630-turn cap |
| --- | ---: | ---: | ---: |
| l2-qwen-v32 | 5 | 1,720 | 3,150 |
| l2-jev-v32 | 3 | 1,032 | 1,890 |
| l2-hybrid-v32 | 3 + 3d | 1,032–2,064 | 1,890–3,780 |

Calibration adds 344 ordinary Jev calls. Worst logical calls per turn, including classifier format repair/fresh retry and three tutor candidates with format repair, are 16/8/17 respectively; transport retries can multiply HTTP attempts by six. The preregistered 10,000-call budget includes Jev and confirmation. Start development with one repetition (15 sessions per arm), inspect actual usage before further rounds, and reserve confirmation capacity. Concurrency is not a budget cap.

### Exact next commands

Run from this directory. Connection identifiers below are copied from the existing calibrated Jev artifact; `jev.callJev` checks them against the configured provider before dispatch. Credentials use the existing transport loader.

```sh
rtk proxy node calibrate-jev-v32.cjs prepare --model jev-latest --endpoint https://api.typesafe.ai/v1/systemone
rtk proxy node calibrate-jev-v32.cjs run --model jev-latest --endpoint https://api.typesafe.ai/v1/systemone --num-workers 25 --live true
rtk proxy node calibrate-jev-v32.cjs run --model jev-latest --endpoint https://api.typesafe.ai/v1/systemone
```

The first command prepares requests. The second executes/resumes the approved calls. The third reuses complete receipts and selects thresholds offline; without receipts it reports incomplete and makes zero calls. A changed input requires a new `--raw-dir`; changed calibrated thresholds require a new `--output`. Finish v3.2 adjudication and its gold freeze before these commands.

Development freeze/run and scoring:

```sh
rtk proxy node simulate.cjs freeze --run-id kp-v3-loop2-r1 --arms l2-qwen-v32,l2-jev-v32,l2-hybrid-v32 --reps 1 --seed-base 2026122000
rtk proxy node simulate.cjs run --run-id kp-v3-loop2-r1 --num-workers 25 --live true
rtk proxy node labeling.cjs export raw/sim/kp-v3-loop2-r1
# After independent labels and adjudication:
rtk proxy node labeling.cjs finalize raw/sim/kp-v3-loop2-r1
rtk proxy node score.cjs raw/sim/kp-v3-loop2-r1 results/loop2-r1-v32.json --standard v3.2
```

Once development selects one candidate, set `LOOP2_CONFIRM_ARM` to its `c2-l2-*` ID. The reserved confirmation uses fresh seed base 2026122600 and runs once against the unchanged baseline:

```sh
rtk proxy node simulate.cjs freeze --run-id kp-v3-loop2-confirm --arms "c2-v2-current,${LOOP2_CONFIRM_ARM:?Set the selected c2-l2-* arm}" --reps 3 --seed-base 2026122600
rtk proxy node simulate.cjs run --run-id kp-v3-loop2-confirm --num-workers 25 --live true
```

Offline build commands and evidence:

```sh
rtk proxy node --test *.test.cjs
rtk proxy python3 -m unittest discover -s ../2026-12-07-kp-overlap-cooperation -p 'test_score*.py'
rtk proxy /Users/admin/anaconda3/bin/python3 -m mypy --follow-imports=silent legacy_metrics.py
rtk proxy node verify-v31.cjs
rtk proxy node simulate.cjs dry-run --run-id kp-v3-loop2-build-dry --arms l2-qwen-v32,l2-jev-v32,l2-hybrid-v32 --num-workers 25 --reps 1
rtk proxy node labeling.cjs export raw/sim/kp-v3-loop2-build-dry
rtk proxy node audit_sim.cjs raw/sim/kp-v3-loop2-build-dry
```

`loop2.test.cjs` covers mocked handler/reducer integration, threshold boundaries and downward revisions, retry exhaustion/quorum ordering, fallback activation and exclusions, calibration failure/prepare/resume/drift, and frozen arm/prompt identity. The dry run spans all three scenarios and five personas, 15 sessions per arm. Its fixed mock probabilities deliberately leave Jev and hybrid KPs open through the cap. See [loop2-build-verification.json](results/loop2-build-verification.json) for observed checks and [the dry-run audit](results/kp-v3-loop2-build-dry-audit.json) for receipt-level zero-HTTP evidence. Mocked verification does not measure model accuracy or establish the acceptance gate.
