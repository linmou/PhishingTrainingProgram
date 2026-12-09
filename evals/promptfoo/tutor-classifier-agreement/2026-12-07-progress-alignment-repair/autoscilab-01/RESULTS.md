# Explicit evidence attribution improves the small screen, but fails acceptance

Intent: report the completed AutoSciLab comparison and the remaining product defect without equating a majority-score improvement with a released fix.

Updated: 2026-12-09. Documentation baseline: `8b5fae2`. Frozen source baseline: `76de80a`.

## Observed results

Six new real-provider experiments completed against the same six exposed production-derived turns:27 KP judgments per experiment, each produced by the unchanged three-vote classifier handler. Revised KPs, histories, qwen3.8-flash settings, reference labels and event aggregation were fixed. Changes were two explanation-instruction packages, detailed in [PLAN.md](PLAN.md) and [interventions.json](interventions.json).

| Query | Explicit attribution | Explicit requirements | Correct majority judgments | False majority credit | Missed majority credit | Individual false-credit judgments /81 |
| --- | --- | --- | --- | --- | --- | --- |
|1 | off | off |24/27 |2 |1 |6 |
|2 | on | off |27/27 |0 |0 |1 |
|3 | on | on |25/27 |2 |0 |6 |
|4 | off | on |25/27 |2 |0 |6 |
|5 | on | off |27/27 |0 |0 |2 |
|6 | off | off |24/27 |2 |1 |6 |

Every output was valid; all108 provider dispatches completed, with no format repairs. The attribution-only prompt corrected the three majority errors in both runs: bare iTunes assent falsely credited, movie action falsely treated as a complete point, and a contextual photo-check answer under-credited. All fixed control majority judgments remained correct.

**No candidate passes the preregistered screen.** Attribution-only still falsely credits movie KP2 in one vote in each repetition, plus iTunes KP1 in one vote in the second repetition. Photo under-credit occurs in one vote in each attribution repetition; the second also has one phone under-credit. Correct majority decisions therefore do not establish reliable individual semantic judgments.

## What the comparison supports

Explicitly asking the classifier to distinguish learner-supplied content from assent is a promising repair direction on this fixed panel. Adding requirement-checking instructions did not preserve that improvement: the combined condition restored both false-credit errors. This challenges the assumption that adding more explicit checks necessarily helps.

These are effects of complete prompt packages, including added length and attention demands. They do not isolate the model's internal reasoning mechanism. All cases were already exposed, the conditions were not randomized, the requirement arms have one run each, and the repeated batches are not new learner populations. No old-versus-new KP effect was measured.

The intervention requested labeled records inside the existing explanation string. It did not introduce schema-validated structured fields or component-level runtime decisions. The LLM still chooses whole-KP events; no runtime parser or Edge/SQL coverage computation changed. Target compliance with every requested record is not guaranteed by valid JSON.

Independent output inspection found incomplete delivery of the requested intervention: requirements-only phone/photo responses omitted the requested explicit task ledger, while a combined-condition phone response exceeded the150-word explanation instruction. Thus this experiment tests asking for those records, not consistently enforcing their production. The failed requirement package does not establish that a reliably produced adequacy ledger would fail.

## AutoSciLab execution and limitations

The actual engine validated the environment, maintained the seven-query budget, fitted five structurally distinct models, selected experiments using disagreement, recorded predictions and observations, updated the hypothesis scoreboard and finalized with its protocol audit passing. Queries5 and6 repeated attribution and baseline respectively after acquisition among those two options.

The initial fit had only two observed cells. Coefficients for the untested requirement factor were unidentified, producing negative extrapolated error rates. Query3 was useful as a missing factorial cell, but that acquisition score is not credible evidence of maximum information gain. This limitation was recorded before observing query3. Later fits followed complete factorial coverage.

Final attribution-model bootstrap selection frequency was0.50 against a0.90 threshold, from20 resamples of six whole batches. No model reached the confidence gate, and none is marked validated. The reported selected model is provisional; the engine's `completed` means its protocol finished, while the stored result explicitly has `development_gate_passed: false` and `production_ready: false`.

## Cost, evidence and verification

-108 real target calls; zero new judge API calls. Independent review used the user-authorized GPT-6 Astra agent.
-402,426 prompt tokens +28,605 completion tokens =431,031 provider-reported tokens. Dollar cost is unknown; no verified billing rate was available. Agent/review token usage is not included in the target-provider count.
-Runs occurred between19:25:43Z and19:29:13Z on2026-12-09. Individual query durations were approximately9.7–16.8 seconds; elapsed time includes fitting and orchestration.
-Stopped at six queries:18 of126 dispatch slots remain, fewer than the36 slots required before starting a query with its full repair allowance. The seventh query was not launched.
-Three mechanical adapter tests passed through the actual local handler with mocked provider responses; mypy passed the five hypothesis files. These checks validate plumbing, not semantic accuracy.
-Frozen manifest: `../raw/autoscilab-01/frozen.json`, fingerprint `86f0f6af9604aeccb16d8d39f338c0702d6ec7f530ab3b5596cb411ccdc95cb8`. Raw directories `query-1` through `query-6` retain complete inputs/outputs, individual votes and reports; `attempts/` retains durable requests/responses and usage. Engine observations, fits, prediction ledger, scoreboard and final audit are under `engine/`. The log records raw-file hashes/counts/sizes.

See [pre-run audit](REVIEW.md), [saved-run review](RESULTS-REVIEW.md), and [experiment log](experiment_log.md).

## Product decision

Retain attribution-only as an unaccepted experiment candidate. No runtime prompt, KP catalog or hosted state was changed by this batch. Full production regression/ordinary/independent-holdout acceptance, sequential progress, tutor behavior and staging/production verification remain open.

The next targeted repair should address the remaining evidence-to-requirement mismatch while preserving the observed attribution gain. First inspect the retained disagreeing votes; repeating the failed requirement-instruction package or claiming more hypotheses proved would not meet that need. New paid work requires a separately bounded, evidence-backed successor plan; this batch is closed.
