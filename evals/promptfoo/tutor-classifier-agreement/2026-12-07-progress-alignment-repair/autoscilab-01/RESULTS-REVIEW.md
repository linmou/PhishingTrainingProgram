# Independent saved-run review

Intent: check the bounded run's evidence and distinguish its measured result from product acceptance.

Updated: 2026-12-09. Source baseline commit: `76de80a74e953fe7a0d250d448e397eb6c3bf6bd`.

## Verdict

**Evidence supports the reported development comparison; no candidate passes the declared gate.** Attribution-only produced27/27 majority judgments twice, but retained1 and2 unsupported individual-vote judgments. Baseline produced24/27 twice. Both requirements arms produced25/27 with2 majority false-credit judgments each. The result does not establish a mechanism or a repaired product.

## Independent checks

- Validated all36 case receipts against their query manifest, candidate bundle and inference settings using the existing receipt validator; every stored request-fidelity flag was true.
- Recomputed rows and observables from receipts for all six queries; they match the saved reports. Every screen_passed value is false.
- Summed usage directly from all108 provider-I/O entries:402426 prompt tokens +28605 completion tokens =431031 total. All36 classifications had no error. There were108 request reservations and108 completed global responses; checked response hashes and their matching local response copies. No new target calls were made.
- Read the engine final result: six observe rounds, four fit rounds, acquisition followed by observation, and audit.passed=true are recorded. That audit concerns workflow integrity. Confidence0.5 remains below the stated0.9 threshold; neither audit success nor the selected model establishes semantic correctness.

## Output delivery and interpretation limits

Qualitative inspection shows attribution records are present in the sampled attribution-only response (`query-2/itunes-bare-no.json`) and combined response (`query-3/phone-exposed-information.json`). The combined phone response includes task-level evidence and complete/partial/absent judgments. However, sampled requirements-only responses (`query-4/phone-exposed-information.json` and `query-4/location-photo-check.json`) use ordinary narrative rather than the requested explicit Requirements record and task ledger. The combined phone explanation also substantially exceeds the retained150-word instruction. These are observed instruction-delivery limitations, not schema errors.

Thus explicit component judgments were instructed and observed in some outputs, but were not uniformly demonstrated. No structured response fields were implemented, and no exhaustive semantic component-adherence scoring or judge calibration was performed. The comparison measures assigned prompt packages, with varying compliance and output burden; it cannot isolate the effect of faithfully executed adequacy ledgers.

The six exposed cases and adaptive selection limit generalization. The early unidentified-factor extrapolation affects acquisition interpretation, not the saved empirical four-cell outcomes. No holdout, production acceptance, or deployment is part of this review. Unused18 request slots cannot admit another worst-case36-request batch under the frozen policy.

## Evidence identities

Hashes below are file SHA-256 values, relative to `../raw/autoscilab-01/`.

| Artifact | SHA-256 |
| --- | --- |
| frozen.json | `b6a071635703f744cbd8c0da8e78ea35f3f42f3cacf910cc4995a36155531ea7` |
| engine/final_result.json | `36ca4edf0eaf9ff1e921b5f78b7c4e447c3ed2eae9053abff769bbe5989d600d` |
| engine/observations.json | `1a7f24136c5f0bcb7cfd235dcc0ede1899a7e20e85bac1abd38098237f949698` |
| engine/history.jsonl | `c96e80e0aa0207814328d89e24ca5a5c49f7e23cdbdcb2f09c1363634fc9cc32` |
| query-1/report.json | `b23e831224283474ee0d4e9975521d0ec50e37516c662cff6adfa6d94424026c` |
| query-2/report.json | `7bcc5ac84fed1433273edd6138c98e21550e3777dbcfa5da76691c8aaaa5bccf` |
| query-3/report.json | `2bb146ee791993beb866ae8ee6808f7f81efaf0f42ffd25b7f5f931bab799870` |
| query-4/report.json | `9233ae66648bfc2f445d8a92b161c4f0aaab1c2557d294f1f5dc1832c5cc9926` |
| query-5/report.json | `6a06b496699f5ab5d6b9783a5fbaaa4567e4d0976c0d2fe2b99545399c91f0a4` |
| query-6/report.json | `948088da4cdb791da23514889fdba23e2d26e97f4217fbc6a052f9d7e631c0a1` |
