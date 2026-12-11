# Independent successor pre-run review

Intent: verify that the structured-output candidates and measurement path can collect bounded development evidence without changing classifier decisions.

Updated: 2026-12-09. Source baseline: `08efde3`.

## Verdict and checked evidence

**Ready for the two frozen candidate screens, at most72 new calls in total.** This is a development comparison, not product acceptance or semantic judge calibration. No paid calls were made during review.

Both candidate patches construct successfully against the validated model-01 source. Mechanical probes through the actual handler each made three mocked calls with a five-item inventory, accepted the extra evidence_checks key, returned no classification error and preserved request_fidelity=true. The generated combined prompt contains neither the single-item instruction `Use zero or one event.` nor `Copy items[0].id`: the existing single-to-all transformer still applies. This checks handler compatibility, not model compliance with the new schema.

All four measurement tests passed independently on Node22.12.0, including missing/duplicate/unknown item records, event mismatch, owned quote references and last-retry selection per classifier member. The audit input path was checked against an actual saved receipt. The checker observes final responses and does not rewrite events, compute semantic coverage or trigger additional retries. Source reports for the historical reference are now pinned to independently reviewed SHA-256 identities; measure(0) verified them and returned3/162 individual false credits,0/54 majority errors and0/54 handler errors.

## Interpretation boundaries

- Extra top-level evidence fields are now actual requested JSON structure. Structural success cannot prove that the model enumerated every mandatory task or judged its evidence correctly. Component adequacy remains an LLM semantic decision requiring independent evaluation.
- Historical schema_invalid_rate=0 is explicitly nonapplicable transport data; exclude it from adherence comparisons. Historical versus fresh differences also include provider/time variation and two versus one repetitions.
- The2400-token ceiling and earlier examples without evidence_checks can impair delivery. Keep actual invalid/truncated outputs and format-repair costs visible. Do not silently expand the token cap or change examples after dispatch.
- Parameter-free hypotheses are narrow repair predictions. With only two new candidate screens, selection cannot establish a mechanism or calibrated generalization. All hypotheses may fail.
- The reuse adapter caps each candidate at36 calls. Exactly the two declared candidate runs therefore cap new dispatches at72; do not create extra candidate directories or repeat paid screens outside that bound.

## Reviewed identities

File hashes are SHA-256. Candidate bundle hashes use the replay helper on the serialized snapshot.

| Artifact | SHA-256 |
| --- | --- |
| PLAN.md | `1c3e0ad2722053f3a1676510075ba233ef307bf6da90990add2d4142849e7ce8` |
| environment.json | `8ce893b08fee78408b6e7e71078646603a0d3f1e8dae34c93042f9fafd7f9558` |
| STRUCTURED-PATCH.json | `87c13d9eb2221f0b01ab2131b11898b862acc5c32b062b35350ee7ed3cd54796` |
| CONSISTENCY-PATCH.json | `6ddb37c19d0658cc8643943b2f20097b082b918cf21b65dac48f8026b3bb4f0b` |
| measurement.cjs | `bc1a115220f3502b475e2b0532a2cf5551fcd5ca0e87196b9c9d3676895eb43a` |
| measurement.test.cjs | `57e553c76f53f32877a42413232ccddd5d2af6488866251207c334d4254cbfed` |
| models/null.py | `5091625216bf68d5883e4867b96300c09bfee705e545a6f54727df8a417388fd` |
| models/structured.py | `f647a39c62eea43217a2b548a52bdd32889e3bfb2f1421620cc764171e844fc6` |
| models/consistency.py | `834709de998085b78e7a77e59ed71a2c558fc504d3399b4ad23fb00cd7d4e2d5` |
| Structured candidate bundle | `8c7038102688653738d8c501cdf9af1aa8fef1849e628c4d52b03967016c5b40` |
| Consistency candidate bundle | `e23092f75511e7aa095efc7e2328fceefbc056f961f057f964f8feaf8a1847b1` |
