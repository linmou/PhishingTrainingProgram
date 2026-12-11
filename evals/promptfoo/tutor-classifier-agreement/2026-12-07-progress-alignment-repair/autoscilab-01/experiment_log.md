# Intent

Record the bounded AutoSciLab question, interventions, execution and evidence without equating a development-screen result with a released product repair.

# Experiment: Explicit evidence attribution and requirement checking

## Metadata

- Log status: completed bounded experiment, six queries; AutoSciLab protocol audit passed; development gate failed and product repair remains unaccepted.
- Created: 2026-12-09T19:24:34Z
- Updated: 2026-12-09T19:30:37Z
- Author or agent: Codex experiment-log-writer, recording the orchestrator's supplied facts.
- Repository and working directory: `/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/tutor-progress-prompt-repair`
- Initial source commit: `76de80a74e953fe7a0d250d448e397eb6c3bf6bd`; new experiment files are uncommitted at plan creation.
- Results address: [../raw/autoscilab-01/engine/final_result.json](../raw/autoscilab-01/engine/final_result.json); [observations](../raw/autoscilab-01/engine/observations.json) and full per-query evidence remain linked below.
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

### Command 5: Observe requirements-only cell01

- Status: Executed.
- Timestamp:2026-12-09T19:27:27.740Z; completed2026-12-09T19:27:40.571Z, recorded oracle interval.
- Working directory and environment: same repository directory and pinned Node22.12.0/conda Python/NumPy1.24.3/SciPy1.11.1/provider `.env` as Command2.
- Exit status:0, supplied by orchestrator.
- Output or log: [query4 report](../raw/autoscilab-01/query-4/report.json), engine observation4/history.

```bash
rtk proxy /Users/admin/anaconda3/bin/python /Users/admin/agentic-development-skills/skills/autoscilab/scripts/autoscilab_engine.py observe --workdir evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/autoscilab-01/engine --experiments-json '[{"attribution":0,"requirements":1}]'
```

### Command 6: Repeat attribution-only cell10

- Status: Executed.
- Timestamp:2026-12-09T19:28:24.725Z; completed2026-12-09T19:28:41.093Z.
- Working directory and environment: same as Command2.
- Exit status:0, supplied by orchestrator.
- Output or log: [query5 report](../raw/autoscilab-01/query-5/report.json), engine observation5/history.

```bash
rtk proxy /Users/admin/anaconda3/bin/python /Users/admin/agentic-development-skills/skills/autoscilab/scripts/autoscilab_engine.py observe --workdir evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/autoscilab-01/engine --experiments-json '[{"attribution":1,"requirements":0}]'
```

### Command 7: Repeat baseline cell00

- Status: Executed.
- Timestamp:2026-12-09T19:29:03.368Z; completed2026-12-09T19:29:13.103Z.
- Working directory and environment: same as Command2.
- Exit status:0, supplied by orchestrator.
- Output or log: [query6 report](../raw/autoscilab-01/query-6/report.json), engine observation6/history.

```bash
rtk proxy /Users/admin/anaconda3/bin/python /Users/admin/agentic-development-skills/skills/autoscilab/scripts/autoscilab_engine.py observe --workdir evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/autoscilab-01/engine --experiments-json '[{"attribution":0,"requirements":0}]'
```

Fit/acquire/memory/finalize events and their settings/results are preserved in [engine history](../raw/autoscilab-01/engine/history.jsonl), state and fits. Their exact shell command strings were not supplied to the writer and are not reconstructed as execution facts; recover them from the orchestrator tool trace if exact CLI replay is required.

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

### Result 4: Requirements-only recovers photo majority but retains false credit

- Informs:RQ1/H3, completing the four factorial cells.
- Run status:completed;18 calls;0 invalid final/member outputs.
- Input: frozen panel, attribution0/requirements1; [query4 manifest](../raw/autoscilab-01/query-4/manifest.json).
- Configuration: unchanged freeze `86f0f6af9604aeccb16d8d39f338c0702d6ec7f530ab3b5596cb411ccdc95cb8`; prompt SHA256 `27c6395919c60c0d18c5d602ff493d46ce3d9f78e8c4e427e3b723293ca6232f`.
- Output/evidence and representative pairs: [query4 report](../raw/autoscilab-01/query-4/report.json) and complete I/O receipts in [query4](../raw/autoscilab-01/query-4/).
- Metric and value:25/27 correct,2 false credits,0 missed majority credit,0 invalid;6/81 member false credits. screen_passed=false.
- Observation: iTunes and movie remain false-covered unanimously; photo majority becomes correct, with one no_event vote. Account majority is correct with one partial vote.
- Interpretation: requirements-only does not repair the false-credit boundary and is rejected for acceptance; one batch does not resolve the mechanism.
- Usage:67,482 prompt +4,244 completion =71,726 tokens;12.831 seconds; dollar cost unknown.
- Raw evidence: `autoscilab-01/query-4`, repository-relative location `../raw/autoscilab-01/query-4/`;44 files,2,532,114 bytes; SHA256 `9ccec752fb3e357dd511bb6fc3af9bd15dd01860c24050e7fab02a071131d8bc` by the Result1 manifest algorithm. Generation command:Command5.

### Result 5: Attribution-only repeats correct majorities, still fails individual gate

- Informs:RQ1/H2 repeatability.
- Run status:completed;18 calls;0 invalid final/member outputs.
- Input: same frozen panel, attribution1/requirements0; [query5 manifest](../raw/autoscilab-01/query-5/manifest.json).
- Configuration: shared freeze and same prompt SHA256 as query2, `747b4f59b300dc49dd30261d7dbf4bc3643a0e3cedae5206550f0b4513be75e6`.
- Output/evidence and representative pairs: [query5 report](../raw/autoscilab-01/query-5/report.json), full [query5 I/O](../raw/autoscilab-01/query-5/).
- Metric and value:27/27 correct majorities,0 majority false/missed credit,0 invalid;2/81 member false credits. screen_passed=false.
- Observation: one vote falsely covers iTunes and one falsely covers movie; photo and phone each contain one under-credit vote, while all final majorities are correct.
- Interpretation: supports descriptive repeatability of the majority result on this panel; strict acceptance still fails and no universal mechanism is established.
- Usage:67,392 prompt +5,857 completion =73,249 tokens;16.368 seconds; dollar cost unknown.
- Raw evidence: `autoscilab-01/query-5`, location `../raw/autoscilab-01/query-5/`;44 files,2,617,658 bytes; SHA256 `6d8c3666fc61cb67b0f6b635a8be5fa5673f195e9fa659d5964a812517d550cb` by the Result1 algorithm. Generation command:Command6.

### Result 6: Baseline repeat preserves the original majority failures

- Informs:RQ1/H1 and H2 comparator repeatability.
- Run status:completed;18 calls;0 invalid final/member outputs.
- Input: same frozen panel, attribution0/requirements0; [query6 manifest](../raw/autoscilab-01/query-6/manifest.json).
- Configuration: shared freeze and same baseline prompt SHA256 as query1, `2ba3b0cf88c7a0726ec06ec83d8ed3761102f4b04cc678fd11d0e075e826d976`.
- Output/evidence and representative pairs: [query6 report](../raw/autoscilab-01/query-6/report.json), full [query6 I/O](../raw/autoscilab-01/query-6/).
- Metric and value:24/27 correct,2 false credits,1 missed credit,0 invalid;6/81 member false credits. screen_passed=false.
- Observation: iTunes/movie are unanimously false-covered; photo is unanimously no_event; positive-control majorities remain correct.
- Interpretation: the baseline failure pattern reproduced. Attribution-only's better majority performance is repeat-observed, but its residual minority errors remain disqualifying.
- Usage:65,286 prompt +3,469 completion =68,755 tokens;9.735 seconds; dollar cost unknown.
- Raw evidence: `autoscilab-01/query-6`, location `../raw/autoscilab-01/query-6/`;44 files,2,410,920 bytes; SHA256 `52311974a990675cabf7ba4c81e10ed28832ad5929fadd5d745e9d4eb442bd7f` by Result1 algorithm. Generation command:Command7.

### Result 7: Protocol completed; confidence and product acceptance gates remain unmet

- Informs:RQ1 and H1–H5.
- Run status:completed bounded workflow; six queries,108 provider calls, all final outputs valid. No deployment.
- Input/configuration: all six frozen queries; five response models; same noise-floor/loss assumptions.
- Output/evidence: [final_result.json](../raw/autoscilab-01/engine/final_result.json), [fits.json](../raw/autoscilab-01/engine/fits.json), [memory.json](../raw/autoscilab-01/engine/memory.json), [history](../raw/autoscilab-01/engine/history.jsonl); representative model-generated pairs are retained in query1–6 receipts.
- Metrics:402,426 prompt +28,605 completion =431,031 total tokens. Final selected attribution model bootstrap frequency0.5 <0.9 threshold; audit.passed=true; development_gate_passed=false; production_ready=false. Remaining18 dispatch slots are below the36-slot admission requirement.
- Observation: baseline24/27 twice; attribution-only27/27 twice; requirements-only25/27 once; joint25/27 once. Attribution-only has three individual false credits across its two runs. No candidate passes every screen gate.
- Interpretation: attribution-only is the best repeated majority result, provisionally selected for reporting rather than accepted as a governing mechanism or product fix. Protocol completion is distinct from behavior acceptance. Stopping preserves the hard budget and complete-query guarantee.
- Final raw provenance snapshot at2026-12-09T19:30:37Z: run_id `autoscilab-01`; location `/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/tutor-progress-prompt-repair/evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/autoscilab-01`;498 files,19,683,062 bytes; aggregate SHA256 `4c26e1dff8e2a59eba70f2fb6203394b3370df72ea0b5b536ae445486b15513b` using the Result1 manifest algorithm. Generation:Commands2–7 plus engine fit/acquire/memory/finalize operations recorded in history. This is a timestamped tree snapshot; later added evidence requires a new snapshot.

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

### Iteration 4:2026-12-09T19:27:27.740Z

- Hypothesis:H3.
- Source provenance:frozen baseline `76de80a74e953fe7a0d250d448e397eb6c3bf6bd` with the same experiment artifacts; requirements-only package enabled, attribution off. Later repository commits do not alter the frozen experimental factors.
- Changed files/factors:`interventions.json` requirements factor selected through unchanged `oracle.cjs`.
- Commands:Command5. Results:Result4.
- Decision:reject candidate for acceptance due two false-credit majorities; H3 mechanism remains uncertain on the sparse panel.
- Revision note:None; factorial coverage now complete.

### Iteration 5:2026-12-09T19:28:24.725Z

- Hypothesis:H2.
- Source provenance:same frozen baseline/artifacts; no prompt revision from query2.
- Changed files/factors:none beyond repeat provider realization of attribution-only cell10.
- Commands:Command6. Results:Result5.
- Decision:inconclusive for a reliable repair, with repeated majority benefit but two individual false credits. Strict acceptance still fails.
- Revision note:None; acquire comparator repeat within budget.

### Iteration 6:2026-12-09T19:29:03.368Z

- Hypothesis:H1, with H2 comparator relevance.
- Source provenance:same frozen baseline/artifacts. Current repository commit later reported as `8b5fae2`; experimental source identity remains the pinned baseline and hashes.
- Changed files/factors:none; baseline00 repeat.
- Commands:Command7. Results:Result6 and final synthesis Result7.
- Decision:inconclusive mechanism and failed repair acceptance. Repeated baseline failure strengthens the descriptive comparator, but final confidence0.5 and residual individual errors prevent acceptance.
- Revision note:stop further provider calls because18 remaining slots cannot admit a complete36-call worst-case query. No new candidate or paid run is planned in this batch.

## Corrections And Deviations

None recorded in this new log. The plan already incorporates the pre-run Node-path correction and complete-query budget guard.

## Analysis Notes

- 2026-12-09T19:24:34Z: This experiment estimates effects of explicit evidence-checking prompt packages on a fixed development panel. Even a winning fitted model or passing screen does not establish reliable learning-progress updates in the product.
- 2026-12-09T19:26:29Z: The orchestrator reported independent Astra review ready and successful pre-call freeze fingerprint `86f0f6af9604aeccb16d8d39f338c0702d6ec7f530ab3b5596cb411ccdc95cb8`. The former Results address was `Not produced`; the canonical address is now the engine observations, with raw query1 evidence retained. No later query is recorded by this entry.
- 2026-12-09T19:28:11Z: The orchestrator supplied later iteration1 commit `635123a`; this is a subsequent provenance note, not a self-reference in the original iteration record.
- 2026-12-09T19:28:11Z: Initial fits based on00/10 had unidentified requirements/joint coefficients and produced negative extrapolated error rates. The engine memory explicitly records those predictions as not meaningful. Selection of11 advances required factorial coverage; it is not evidence of optimal information acquisition or a discovered mechanism. All five hypotheses remain uncertain at this stage. Query4 is not recorded by this entry.
- 2026-12-09T19:30:37Z: Iterations2/3 were subsequently committed as `8b5fae2`; iteration1 was recorded in `635123a`. Query4 completed the factorial design. The attribution model's bootstrap frequency was0.3 after query4,0.4 after query5 and0.5 after query6; none reaches0.9. Acquisition selected10 then00 for repeated comparison. All hypotheses remain uncertain; the engine completed its protocol audit at2026-12-09T19:30:09.992610Z without claiming scientific confidence or product acceptance.
- 2026-12-09T19:30:37Z: Final result address is now `../raw/autoscilab-01/engine/final_result.json`; the former observations address is retained. The observed benefit is limited to this exposed six-case panel. Extra instruction attention/format effects, individual semantic errors and unseen-case generalization remain unresolved. No runtime structured fields or component-derived credit were introduced: labeled summaries were emitted within the existing explanation contract, and the LLM selected whole-item events.
- Final review addendum:the orchestrator reports independent verification of all36 case receipts, hashes, request fidelity, recomputed reports and108-call usage. Qualitative inspection found requirements-only phone/photo outputs omit the requested explicit ledger, and combined phone output exceeds the150-word instruction. Valid JSON therefore does not establish consistent realization of the structured task-check intervention. Interpret results as effects of requesting those records, not proof that every requested component judgment was produced. This further limits mechanism attribution; runtime component fields were not implemented. See [RESULTS.md](RESULTS.md) for the independent-review caveat.

- 2026-12-09 later evaluation direction: The user challenged the 27/27 majority plus zero individual false-credit six-case screen as susceptible to overfitting after repeated prompt tuning. Preserve this experiment's preregistered gate and its failed verdict. The attribution-only package reached 27/27 final majority judgments twice but has not been broadly validated. Freeze it for independent production and ordinary-case evaluation of final majority updates, using the existing macro F1 target above 0.90; inspect member votes diagnostically. Final acceptance criteria and hosted checks are under revision. This note does not retroactively pass the old screen or approve release.

## Next Research Directions

### Direction 1: Which unobserved factor cell best separates current models?

- Motivating evidence: complementary failures in prior screens and no results yet from this factorial experiment.
- Factor to change: binary attribution/requirements combination selected using model disagreement, while completing the four-cell design.
- Factors to hold constant: model, histories, inventories, labels, handler and inference settings.
- Evaluation: engine acquisition predictions against the next real batch, followed by case-level checks and whole-batch uncertainty.
- Priority: high; this is the next discriminating step after the planned initial observations.
- Disposition2026-12-09T19:30:37Z:all four cells observed; this planned direction is complete for the bounded panel. Numerical acquisition was underidentified initially, so no maximal-information claim is supported.

### Direction 2: Does a promising intervention reproduce and generalize?

- Motivating evidence: prior one-screen gains regressed under later prompt changes; current results remain unrun.
- Factor to change: repeated independent provider calls first; if a candidate qualifies, separately expand to independently authored and ordinary acceptance cases.
- Factors to hold constant: freeze the candidate before repeats and unseen acceptance; retain reference semantics and whole-item LLM decisions.
- Evaluation: no false credit, no invalid output, no control regression, followed by sequential tutor/classifier and hosted persistence checks under the existing release gates.
- Priority: high if a candidate qualifies; no release inference from development-model ranking alone.
- Disposition2026-12-09T19:30:37Z:majority repeatability observed for attribution-only, but no candidate qualifies under the individual false-credit gate. Further paid generalization work is not planned in this batch. Saved attribution-only minority-error receipts provide the concrete evidence for selecting any later repair; do not relax the gate to promote this candidate.
