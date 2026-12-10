# KP v3 × prompt alignment: 2×2 build

Intent: make the owner-approved task and evidence rules testable through a frozen, auditable closed-loop experiment.

Updated: 2026-12-10. Source baseline: `978cda3e336bc857df12c46b1c9418afe5b2a21e`. Build artifacts are uncommitted; each run freezes its actual source hashes.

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
