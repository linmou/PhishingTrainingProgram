# Bounded AutoSciLab repair experiment

Intent: spend at most seven new experiments on discriminating concrete classifier repairs, with complete evidence and an explicit product acceptance boundary.

Updated: 2026-12-09. Source baseline: `76de80a74e953fe7a0d250d448e397eb6c3bf6bd`.

## Question and changed factors

Does requiring explicit attribution of learner evidence, explicit checking of each configured requirement, or their combination improve the actual classifier's coverage decisions? Both interventions use labeled records inside the existing explanation string. They introduce no new response fields, semantic parsing, component-derived coverage, target hints, or changes to the tutor. The LLM still selects whole-point events.

The reference is the immutable candidate08 prompt in `../raw/model-01/frozen.json`, using qwen3.8-flash. The two binary factors are exact strings in `interventions.json`. Additional wording, attention and output length are inseparable parts of each intervention: findings concern those packages, not an isolated cognitive mechanism. Revised KPs are fixed; this does not measure old-versus-new KP improvement.

## Fixed public environment and acceptance signal

Use the six cases from screen-replay.cjs, complete histories/inventories, unchanged adjudicated labels, unchanged production three-vote handler/reducer and inference settings. Each batch is 18 initial calls and27 majority judgments. Also retain all81 individual judgments, invalid jobs, per-case changes, full I/O and usage. Correlated votes are not independent cases. Failed output remains an error in the27 denominator; no success-only filtering.

Public environment: environment.json. This is an exposed development panel, not a hidden simulator or unseen holdout. The adapter owns references/scoring and exposes only observable error rates to AutoSciLab. Existing known labels are not model instructions. The output is a bounded intervention comparison with explicit uncertainty, not a discovered universal law.

The screen passes only with27/27 correct, no false credit (including individual votes), no invalid output, and no control regression. A passing screen is insufficient for release. The original full production-failure gate, independent ordinary/holdout coverage, sequential progress, tutor behavior, revised-KP runtime integration and hosted staging/production checks remain required.

## Budget and adaptive allocation

At most seven oracle queries and126 total new provider requests including format repairs; at most36 requests per query. The adapter reserves slots before dispatch and records responses immutably. Max completion length remains2400 tokens per request. Exact measured prompt/completion usage and runtime are recorded; dollar cost is unknown unless a verified rate is available. No fresh judge calls are budgeted. Independent review uses the user-authorized GPT-6 Astra agent.

Start with00 and10 (baseline and attribution). Fit distinct null, attribution-only, requirements-only, additive and interaction response models. Use AutoSciLab acquisition for the next point, ensuring all four factorial cells are observed before attributing interaction. Reserve the last three queries for repeatability of the best qualifying intervention and its comparator; acquisition may choose between them. Seven is a ceiling, not a requirement to spend on further edits. No prompt changes within this frozen batch.

All models predict batch error rate. Linear coefficients are local contrasts over binary inputs, not a psychological law. Use MSE, noise floor0.05 in standardized squared-error units (a conservative modelling assumption, not calibrated measurement noise), and bootstrap over whole batches, never individual votes; report low sample size and confidence conditional on the candidate family. Requirements-only coefficients are initially unidentified; do not interpret them until that factor has a contrast. Require at least two observe rounds, acquisition followed by observation, and the complete hypothesis scoreboard. Record all model assumptions and settings in the engine ledger.

Run exactly one point per engine observe invocation so durable query IDs remain aligned on interruption. Pin Node22.12.0 in the oracle command. A fresh query requires36 available dispatch slots, enough for every permitted repair; if fewer remain, stop below the seven-query ceiling. Thus126 calls support six complete queries if none need repair, with18 unused slots, rather than risking a truncated seventh query. Raw attempts remain counted across interruption. Provider/parser failure is reported separately from semantic failure.

## Evidence and delivery

Code/config/compact results are tracked here. Raw manifests, engine ledger, fitted models, request/response reservations, receipts and reports are under `../raw/autoscilab-01/`. Hash the source, dependencies, adapter, intervention definitions and environment before the first provider call; validate on resume. Reuse successful job receipts after interruption. Missing configured credentials or changed endpoint fails explicitly.

Root owns the run and any eventual release; this batch mutates no hosted state. If no intervention passes, finish the seven-query experiment with an explicit failed/inconclusive repair verdict rather than promoting the highest average. Any release-bound successor must follow the repository staging lease and exact-artifact staging → merge → production gates.
