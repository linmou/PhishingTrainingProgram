# Independent pre-run review

Intent: establish whether the bounded prompt comparison is ready to collect development evidence through the existing classifier handler.

Updated: 2026-12-09. Source baseline commit: `76de80a74e953fe7a0d250d448e397eb6c3bf6bd`.

## Verdict and evidence

**Ready to freeze and run the bounded development screen. This is not product acceptance.** Reviewed PLAN.md, environment.json, interventions.json, oracle.cjs, oracle.test.cjs and the reused model/screen replay adapters. No paid calls were made in this review. Engine observations were empty.

The original bare-node runtime blocker is resolved by the absolute Node22.12.0 oracle command. Source `model.validateFrozen` passed using that executable, including inherited artifact/dependency checks. All three mechanical tests passed on Node22.12.0: baseline identity/prompt-only changes, actual-handler compatibility for all four arms with complete item inventories, and missing-output/minority-false-credit accounting. These tests use mocked responses and establish adapter behavior, not semantic improvement.

The interventions retain the existing response shape and LLM event selection. All four candidate bundles were constructed successfully. The adapter calls the existing model replay path, preserves request fidelity checks, and retains complete receipts and individual votes. Failed judgments remain in the denominator. Prompt-package confounds and exposed-panel limitations are explicit.

The adapter reserves durable slots before provider calls and checks both per-query and global limits. The new36-slot admission condition avoids deliberately starting a fresh query with insufficient worst-case format-repair capacity. Single-point observe invocations are an operational requirement because query identity derives from the engine observation count.

## Boundaries to preserve during the run

- Four cells must actually complete before interpreting interaction. If repairs exhaust the budget sooner, report that contrast as unidentified. The126-request ceiling can permit fewer than seven batches; with no repairs the admission rule permits six, so the planned final three repeats are contingent rather than guaranteed.
- Interruptions can leave reserved calls without completed case receipts. Re-running an unfinished case can consume more slots and exhaust a query cap. Retain these events as operational failures; do not infer semantic inferiority from a truncated resumed query.
- Budget reservation integrity and concurrent/resume behavior were inspected, not covered by the three existing tests. Use the documented single-owner serial observe procedure. No claim of general concurrent-run safety is supported.
- The150-word explanation limit remains alongside the extra ledgers. Output burden and instruction competition are part of the intervention package. Inspect actual responses for whether the requested records appear, without adding post-hoc semantic parser rules.
- Keep raw provider/parser failures separate from semantic failures, report tokens and runtime from retained provider evidence, and label dollars unknown until a verified rate exists.
- Adaptive model scores on six exposed cases are descriptive. This review does not validate model-fitting/acquisition implementation or confer confidence calibration. Preserve the scoreboard and acquisition evidence, and retain the independent full acceptance gate.

## Reviewed identities

Source frozen fingerprint: `1bd6a2a7f798fe7b965d89786c73679a42a841c91119ba19b7627bffe5c85b0c`.

| Artifact | SHA-256 |
| --- | --- |
| PLAN.md | `194271b210999e423b726183b3cbb6d1178e48160a062e18f7c5f75c3df1bfd0` |
| oracle.cjs | `416555744555c8dcb19933800dd92b8d98b3072e21ad8825d1055d65990d7f23` |
| oracle.test.cjs | `971f2a0914225e9c71a01b0810de5affeeea6aaf51c1fff40afcfd2c932d30b6` |
| interventions.json | `8b3ddbeb57dc5852afc9dbbc23d9f0d6bebeef7b892afe125f47fcaf627f0dc6` |
| environment.json | `d0d689554484af442da7e8c51a9b60861d16612aa53009514214f29d0c758259` |

Candidate bundle hashes use the replay SHA-256 helper over the serialized snapshot. Arm digits are attribution then requirements.

| Arm | Bundle SHA-256 |
| --- | --- |
|00 | `2ba3b0cf88c7a0726ec06ec83d8ed3761102f4b04cc678fd11d0e075e826d976` |
|10 | `747b4f59b300dc49dd30261d7dbf4bc3643a0e3cedae5206550f0b4513be75e6` |
|01 | `27c6395919c60c0d18c5d602ff493d46ce3d9f78e8c4e427e3b723293ca6232f` |
|11 | `972f47a83870109b332278a48c52aec92f6fad0b33a1771de6357c96299e930d` |
