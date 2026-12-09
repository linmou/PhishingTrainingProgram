# Intent

Record the bounded AutoSciLab question, interventions, execution and evidence without equating a development-screen result with a released product repair.

# Experiment: Explicit evidence attribution and requirement checking

## Metadata

- Log status: running; queries1–3 recorded; product repair remains unaccepted.
- Created: 2026-12-09T19:24:34Z
- Updated: 2026-12-09T19:28:11Z
- Author or agent: Codex experiment-log-writer, recording the orchestrator's supplied facts.
- Repository and working directory: `/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/tutor-progress-prompt-repair`
- Initial source commit: `76de80a74e953fe7a0d250d448e397eb6c3bf6bd`; new experiment files are uncommitted at plan creation.
- Results address: [../raw/autoscilab-01/engine/observations.json](../raw/autoscilab-01/engine/observations.json); full per-query evidence is linked below.
- Configuration: [PLAN.md](PLAN.md), [environment.json](environment.json), [interventions.json](interventions.json), and [models/](models/).
- Planned private evidence location: `../raw/autoscilab-01/`; exact frozen identities and evidence manifest are pending execution.

## Research Questions

### RQ1: Does explicit evidence attribution, configured-requirement checking, or their combination improve learning-credit decisions against frozen candidate08 with qwen3.8-flash?

- Origin: Derived from [the preceding repair experiment log](../experiment_log.md), especially H9–H11 and their bounded screens.
- Prior result motivating this question: candidates12 and13 each scored26/27 with different remaining mistakes; combining their instructions in candidate14 scored24/27 and retained false credit and a missed-credit regression. None passed acceptance.
- Answer criterion: compare all four binary-factor cells before interpreting interaction; preserve case-level outcomes and individual votes, then test repeatability within the budget. Development acceptance requires27/27 majority decisions correct, no individual false credit, no invalid output and no control regression. Generalization and hosted product acceptance remain separate.

## Hypotheses

All five hypotheses are preregistered, address RQ1 and predict the batch majority error rate. Their fitted forms are local response descriptions, not claims of discovered cognitive mechanisms. Direction and uncertainty must be reported from data; the parameter bounds permit both improvement and harm. Sparse observations do not justify declaring a hypothesis false solely because another has lower BIC.

### H1: Null response model

- Model: [models/null.py](models/null.py), `error = baseline`.
- Expected observation: the four intervention cells show no reproducible systematic error-rate difference.
- Rejection observation: replicated factor-dependent differences cannot be explained by the constant response within observed batch variability.
- Status: preregistered.

### H2: Attribution-only response model

- Model: [models/attribution.py](models/attribution.py), `error = baseline + attribution_effect * attribution`.
- Expected observation: error changes with attribution, while requirements adds no reproducible effect at either attribution level.
- Rejection observation: a reproducible requirements effect or joint-only pattern remains unexplained by attribution alone.
- Status: preregistered.

### H3: Requirements-only response model

- Model: [models/requirements.py](models/requirements.py), `error = baseline + requirements_effect * requirements`.
- Expected observation: error changes with requirements, while attribution adds no reproducible effect at either requirements level.
- Rejection observation: a reproducible attribution effect or joint-only pattern remains unexplained by requirements alone.
- Status: preregistered.

### H4: Additive response model

- Model: [models/additive.py](models/additive.py), `error = baseline + attribution_effect * attribution + requirements_effect * requirements`.
- Expected observation: the combined cell's change is consistent with the sum of the two single-factor changes.
- Rejection observation: a reproducible combined-cell deviation from the additive prediction exceeds the observed uncertainty.
- Status: preregistered.

### H5: Joint-only interaction model

- Model: [models/interaction.py](models/interaction.py), `error = baseline + joint_effect * attribution * requirements`.
- Expected observation: baseline and both single-factor cells are similar, while the joint cell differs reproducibly.
- Rejection observation: a reproducible effect in a single-factor cell is inconsistent with this joint-only form.
- Status: preregistered.

## Experiment Design

- Independent factors: attribution instruction off/on and requirements instruction off/on, using the exact inserted records in `interventions.json`. Both alter the existing explanation string; the LLM still chooses final whole-item events.
- Controls: candidate08 source snapshot from `../raw/model-01/frozen.json`, qwen3.8-flash, temperature0, max2400 tokens, thinking off, JSON output, three votes, two format attempts, unchanged handler/reducer, full histories and inventories, fixed revised KPs and reference labels.
- Inputs: six fixed cases selected by `../screen-replay.cjs`,27 point judgments per query and81 individual member judgments. Exact hashes will be frozen before calls.
- Evaluation: `oracle.cjs` reports incorrect/invalid majority rate, false-credit rate, missed-credit rate, invalid rate and member false-credit rate; failed/missing judgments remain in denominators. Retain per-case outcomes, raw requests/responses, usage and errors. Models fit majority error with MSE and standardized squared-error noise floor0.05; this floor is an explicit conservative assumption, not measured noise. Bootstrap whole query batches, not correlated votes.
- Allocation: start00 then10; fit competing models and acquire subsequent points, completing all four cells before interpreting interaction. Later queries assess repeatability and comparison; frozen prompts cannot change within this batch.
- Stopping rule: at most seven queries and126 provider requests including failures and repairs; at most36 requests per query. A new query requires36 available slots. Consequently six no-repair queries consume108 calls, leaving18 unusable slots rather than permitting a potentially truncated seventh query. One point per engine observe invocation preserves resumable query identity.
- Known confounders: package effects include added wording, attention and output burden; six exposed cases cannot establish unseen-case generalization; temporal provider variation, tiny batch count and correlated votes constrain inference. Revised KPs are fixed, so this does not estimate old-versus-new KP gains.
- Environment: Node22.12.0 pinned in the oracle command; `/Users/admin/anaconda3/bin/python` provides NumPy/SciPy; provider configuration comes from `tutor-system/.env` and documented `.env.example`. Credentials are not logged. Dollar cost remains unknown until verified pricing is supplied; measured token usage is required.
- Independent review: user-authorized GPT-6 Astra; final exact-artifact review was pending at plan creation. The orchestrator subsequently reported the review ready and a successful freeze; see the dated note below.

## Execution Commands

### Command 1: Observe the unchanged baseline cell00

- Status: Planned.
- Timestamp, exit status and output: Not executed.
- Working directory: `/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/tutor-progress-prompt-repair`
- Environment: Node22.12.0 via the pinned environment oracle; Python/NumPy/SciPy as above; configuration `tutor-system/.env`; engine state `../raw/autoscilab-01/engine`.

```bash
rtk proxy /Users/admin/anaconda3/bin/python /Users/admin/agentic-development-skills/skills/autoscilab/scripts/autoscilab_engine.py observe --workdir evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/autoscilab-01/engine --experiments-json '[{"attribution":0,"requirements":0}]'
```

Further exact acquisition, fit and observation commands will be recorded when supplied, preserving adaptive choices and their reasons.

### Command 2: Execute the planned baseline observation

- Status: Executed; exact command matches Command1, whose planned record is retained.
- Timestamp: 2026-12-09T19:25:43.718Z (recorded oracle start); completed2026-12-09T19:25:55.197Z.
- Working directory: `/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/tutor-progress-prompt-repair`
- Environment: pinned Node22.12.0; conda Python with NumPy1.24.3/SciPy1.11.1; `tutor-system/.env` provider configuration; frozen settings in `../raw/autoscilab-01/frozen.json`.
- Exit status: 0, supplied by the orchestrator.
- Output or log: [query1 report](../raw/autoscilab-01/query-1/report.json), [engine observations](../raw/autoscilab-01/engine/observations.json), [engine history](../raw/autoscilab-01/engine/history.jsonl).

```bash
rtk proxy /Users/admin/anaconda3/bin/python /Users/admin/agentic-development-skills/skills/autoscilab/scripts/autoscilab_engine.py observe --workdir evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/autoscilab-01/engine --experiments-json '[{"attribution":0,"requirements":0}]'
```

### Command 3: Observe attribution-only cell10

- Status: Executed.
- Timestamp:2026-12-09T19:26:03.786Z; completed2026-12-09T19:26:16.862Z, from the recorded oracle interval.
- Working directory and environment: same repository working directory and pinned Node22.12.0/conda Python/NumPy1.24.3/SciPy1.11.1/provider `.env` as Command2.
- Exit status:0, supplied by the orchestrator.
- Output or log: [query2 report](../raw/autoscilab-01/query-2/report.json), engine observation2 and history.

```bash
rtk proxy /Users/admin/anaconda3/bin/python /Users/admin/agentic-development-skills/skills/autoscilab/scripts/autoscilab_engine.py observe --workdir evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/autoscilab-01/engine --experiments-json '[{"attribution":1,"requirements":0}]'
```

### Command 4: Observe acquired joint cell11

- Status: Executed.
- Timestamp:2026-12-09T19:26:56.920Z; completed2026-12-09T19:27:13.705Z, from the recorded oracle interval.
- Working directory and environment: same as Command2.
- Exit status:0, supplied by the orchestrator.
- Output or log: [query3 report](../raw/autoscilab-01/query-3/report.json), engine observation3 and history. Acquisition selected11; its initial numerical score is not an information-optimality claim, as explained in Analysis Notes.

```bash
rtk proxy /Users/admin/anaconda3/bin/python /Users/admin/agentic-development-skills/skills/autoscilab/scripts/autoscilab_engine.py observe --workdir evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/autoscilab-01/engine --experiments-json '[{"attribution":1,"requirements":1}]'
```

## Results

Not produced: no live query results were supplied for this plan. The orchestrator reports three adapter tests and mypy over five model files passed; these are mechanical checks, not classification accuracy. Exact execution timestamps and durable output paths were not supplied, so no executed-command or formal result record is inferred from that report.

### Result 1: Baseline00 retains three incorrect learning-credit judgments

- Informs: RQ1/H1; comparator evidence for H2–H5.
- Run status: completed,18 provider calls, six cases, no invalid final/member outputs.
- Recorded provider usage:65,286 prompt tokens +3,713 completion tokens =68,999 total tokens, summed from the18 saved response usage objects. Recorded oracle duration11.479 seconds; dollar cost unknown because verified billing rates were not supplied.
- Input: frozen six-case full-history/full-inventory panel; [query1 manifest](../raw/autoscilab-01/query-1/manifest.json), attribution0/requirements0.
- Configuration: frozen fingerprint `86f0f6af9604aeccb16d8d39f338c0702d6ec7f530ab3b5596cb411ccdc95cb8`; prompt bundle SHA256 `2ba3b0cf88c7a0726ec06ec83d8ed3761102f4b04cc678fd11d0e075e826d976`; unchanged candidate08/qwen3.8 settings.
- Output and representative pairs: [report](../raw/autoscilab-01/query-1/report.json); complete requests and responses in [query1](../raw/autoscilab-01/query-1/), including `itunes-bare-no.json`, `movie-publish-afterwards.json`, `location-photo-check.json` and `attempts/`.
- Metric and value:24/27 majority judgments correct;2/27 false credit,1/27 missed credit,0/27 invalid;6/81 individual false-credit judgments,0/81 invalid. Error rate0.1111111111; screen_passed=false; production_ready=false.
- Observation: iTunes point0 and movie point1 receive unsupported demonstrated_understanding in all three votes. Photo-check point1 receives no_event in all three votes despite its demonstrated_understanding reference. The three positive controls are majority-correct; one phone vote is partial.
- Interpretation: baseline reproduces known failure boundaries. This alone cannot support or reject any intervention-effect hypothesis.
- Evidence path: [query1 report](../raw/autoscilab-01/query-1/report.json) and engine observation1.
- Raw evidence manifest: run_id `autoscilab-01/query-1`; location `/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/tutor-progress-prompt-repair/evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/autoscilab-01/query-1`;44 files,2,423,096 bytes. Aggregate SHA256 `59c22c5a582efc6186134a68a5a8e1ee0032f57d79cafb09b2d5ba9556447055`, computed over JSON of the recursively filename-sorted array of `{path,bytes,sha256}` records, with relative paths and per-file SHA256. Generation command: Command2.

### Result 2: Attribution-only reaches correct majorities but retains minority errors

- Informs:RQ1/H2 and comparison with H1.
- Run status:completed;18 provider calls; six cases;0 invalid final/member outputs.
- Input: frozen panel, attribution1/requirements0; [query2 manifest](../raw/autoscilab-01/query-2/manifest.json).
- Configuration: shared frozen fingerprint `86f0f6af9604aeccb16d8d39f338c0702d6ec7f530ab3b5596cb411ccdc95cb8`; prompt bundle SHA256 `747b4f59b300dc49dd30261d7dbf4bc3643a0e3cedae5206550f0b4513be75e6`.
- Output and representative pairs: [query2 report](../raw/autoscilab-01/query-2/report.json); complete I/O in [query2](../raw/autoscilab-01/query-2/), including movie and photo receipts.
- Metric and value:27/27 majority-correct;0 false credit,0 missed credit,0 invalid majority judgments;1/81 individual false credit and1/81 individual under-credit; screen_passed=false.
- Observation: all three baseline majority errors are corrected. Movie point1 still has one demonstrated_understanding vote where initial_signal is required; photo point1 has one initial_signal vote where demonstrated_understanding is required.
- Interpretation: promising majority result, but the preregistered individual false-credit gate fails and repeatability is unknown.
- Usage:67,392 prompt +5,249 completion =72,641 tokens;13.076 seconds recorded oracle duration; dollar cost unknown without verified rates.
- Raw evidence: run_id `autoscilab-01/query-2`, location `../raw/autoscilab-01/query-2/` under the absolute repository working directory;44 files,2,590,299 bytes; aggregate SHA256 `3ee75f89d266a3906fe230885f2c1c2160268cc60fc2a0860ad0ed9ffec507f4` using the same sorted relative-path/bytes/per-file-SHA256 JSON manifest algorithm as Result1. Generation command:Command3.

### Result 3: Joint instructions restore both false-credit majorities

- Informs:RQ1/H5 and comparison with H2/H4.
- Run status:completed;18 provider calls; six cases;0 invalid final/member outputs.
- Input: frozen panel, attribution1/requirements1; [query3 manifest](../raw/autoscilab-01/query-3/manifest.json).
- Configuration: same frozen fingerprint; prompt bundle SHA256 `972f47a83870109b332278a48c52aec92f6fad0b33a1771de6357c96299e930d`.
- Output and representative pairs: [query3 report](../raw/autoscilab-01/query-3/report.json); complete I/O in [query3](../raw/autoscilab-01/query-3/), including iTunes and movie receipts.
- Metric and value:25/27 majority-correct;2/27 false credit,0 missed credit,0 invalid;6/81 individual false credit,0/81 invalid. Photo and phone each also contain one under-credit vote. screen_passed=false.
- Observation: iTunes point0 and movie point1 are falsely covered by all three votes. Photo's majority remains correct.
- Interpretation: reject this joint prompt package as an accepted repair. A single noisy batch does not formally falsify the joint-only response model, and the full factorial design is not yet complete.
- Usage:69,588 prompt +6,073 completion =75,661 tokens;16.785 seconds recorded oracle duration; dollar cost unknown.
- Raw evidence: run_id `autoscilab-01/query-3`, location `../raw/autoscilab-01/query-3/` under the absolute repository working directory;44 files,2,715,494 bytes; aggregate SHA256 `8935a0f60bcd3ad073254215622aab6ec84b06e034d6af14de2d6f7efaebe3c4` using the Result1 manifest algorithm. Generation command:Command4.

## Iterations

Not produced.

### Iteration 1: 2026-12-09T19:25:43.718Z

- Hypothesis: H1, with comparator relevance to H2–H5.
- Source commit: `76de80a74e953fe7a0d250d448e397eb6c3bf6bd` plus the new uncommitted `autoscilab-01/` adapter, tests, environment, intervention definitions, plan, review and model files; exact execution artifacts are pinned in the frozen manifest.
- Files or configs changed: new `oracle.cjs` exposes the actual frozen classifier to AutoSciLab; `environment.json` defines the two factors and bounded observations; `interventions.json` defines prospective prompt packages; `models/*.py` define competing response forms. Query1 uses both interventions off and does not alter baseline prompt content.
- Commands: Command2, matching planned Command1.
- Results: Result1.
- Decision: inconclusive. A baseline alone cannot discriminate H1 from intervention-effect rivals; the development screen fails with two false credits and one missed credit.
- Revision note: None; proceed with the preregistered attribution comparison within the frozen budget.

### Iteration 2:2026-12-09T19:26:03.786Z

- Hypothesis:H2.
- Source commit:`76de80a74e953fe7a0d250d448e397eb6c3bf6bd` plus the same frozen new experiment files.
- Changed files/factors:`interventions.json` attribution instruction enabled through `oracle.cjs`; requirements remains off. Full prompt/settings/case identities are fixed by the manifest; no mid-run edits.
- Commands:Command3. Results:Result2.
- Decision:inconclusive.27/27 majority correctness is promising, but one individual false credit fails the strict gate and this is one batch.
- Revision note:None; continue factorial comparison and bounded replication.

### Iteration 3:2026-12-09T19:26:56.920Z

- Hypothesis:H5.
- Source commit:same baseline and frozen artifacts as Iteration2.
- Changed files/factors:both attribution and requirements instruction packages enabled; unchanged full-case handler and settings.
- Commands:Command4. Results:Result3.
- Decision:reject the joint candidate for repair acceptance, because25/27 includes two false-credit majorities and six individual false credits. Mechanistic discrimination remains inconclusive without complete-factor coverage and repeats.
- Revision note:None; do not promote the joint package or interpret initial acquisition as optimal information gain.

## Corrections And Deviations

None recorded in this new log. The plan already incorporates the pre-run Node-path correction and complete-query budget guard.

## Analysis Notes

- 2026-12-09T19:24:34Z: This experiment estimates effects of explicit evidence-checking prompt packages on a fixed development panel. Even a winning fitted model or passing screen does not establish reliable learning-progress updates in the product.
- 2026-12-09T19:26:29Z: The orchestrator reported independent Astra review ready and successful pre-call freeze fingerprint `86f0f6af9604aeccb16d8d39f338c0702d6ec7f530ab3b5596cb411ccdc95cb8`. The former Results address was `Not produced`; the canonical address is now the engine observations, with raw query1 evidence retained. No later query is recorded by this entry.
- 2026-12-09T19:28:11Z: The orchestrator supplied later iteration1 commit `635123a`; this is a subsequent provenance note, not a self-reference in the original iteration record.
- 2026-12-09T19:28:11Z: Initial fits based on00/10 had unidentified requirements/joint coefficients and produced negative extrapolated error rates. The engine memory explicitly records those predictions as not meaningful. Selection of11 advances required factorial coverage; it is not evidence of optimal information acquisition or a discovered mechanism. All five hypotheses remain uncertain at this stage. Query4 is not recorded by this entry.

## Next Research Directions

### Direction 1: Which unobserved factor cell best separates current models?

- Motivating evidence: complementary failures in prior screens and no results yet from this factorial experiment.
- Factor to change: binary attribution/requirements combination selected using model disagreement, while completing the four-cell design.
- Factors to hold constant: model, histories, inventories, labels, handler and inference settings.
- Evaluation: engine acquisition predictions against the next real batch, followed by case-level checks and whole-batch uncertainty.
- Priority: high; this is the next discriminating step after the planned initial observations.

### Direction 2: Does a promising intervention reproduce and generalize?

- Motivating evidence: prior one-screen gains regressed under later prompt changes; current results remain unrun.
- Factor to change: repeated independent provider calls first; if a candidate qualifies, separately expand to independently authored and ordinary acceptance cases.
- Factors to hold constant: freeze the candidate before repeats and unseen acceptance; retain reference semantics and whole-item LLM decisions.
- Evaluation: no false credit, no invalid output, no control regression, followed by sequential tutor/classifier and hosted persistence checks under the existing release gates.
- Priority: high if a candidate qualifies; no release inference from development-model ranking alone.
