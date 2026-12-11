# Independent saved-run review

Intent: verify the successor measurements and bound their interpretation before further repair work.

Updated: 2026-12-09. Source baseline: `08efde3`.

## Verdict and verified measurements

**Neither candidate passes.** Independently validated both frozen screens, all12 case receipts and request-fidelity flags; recomputed both complete measurement artifacts exactly. Durable budget records validate18 completed requests per candidate, no dispatch uncertainty. Summed usage is136962 prompt +39067 completion =176029 tokens across36 requests. This review made no paid calls.

| Candidate | Correct majority judgments | Majority false credit | Missed credit | Individual false credit | Schema-valid final responses |
| --- | --- | --- | --- | --- | --- |
| Structured |25/27 |1 |0 |4/81 |3/18 |
| Consistency |24/27 |1 |1 |4/81 |6/18 |

Both have zero handler-invalid judgments. Schema-invalid counts are15/18 and12/18 respectively: do not label3/18 and6/18 as invalid rates. Both18-call totals imply no additional format-repair calls.

## Concrete semantic failure

In the first structured response for movie-publish-afterwards, the record lists only the behavior requirement, publishing afterwards, then selects demonstrated_understanding. It omits the configured observation about announcing absence from home. In the first consistency response, that observation is listed, but its evidence is the learner's earlier “because someone could find you there.” The record labels that destination risk as meeting the home-absence requirement. Both produce the wrong covered event under the unchanged reference.

This separates two observed failures: a mandatory component can be omitted, and a present component can be matched to the wrong relationship. Structured fields were implemented and measured; their presence does not establish semantic correctness. The examples also put nonempty missing-component lists on unrelated items, contrary to the requested empty-array shape. These examples explain observed errors but are not an exhaustive component-level semantic audit or calibrated judge evaluation.

## Protocol limits

The engine records three manual observations, including the historical pooled reference, and audit.passed=true. The declared operational deviation remains material: initial engine commands failed without the Python launcher; the consistency candidate was dispatched before the corrected acquisition command. Recording acquisition before inspecting its results does not make the dispatch prospectively acquisition-selected. Both candidates were already declared, so the measurements remain usable as a bounded comparison, but prospective acquisition optimality is unsupported.

All three numerical hypotheses miss the new individual false-credit rates. The null model is a relative ranking within that restricted family, not a demonstrated explanation. Historical baseline, exposed cases, one fresh repetition per candidate, and the schema failures constrain inference. No runtime release, holdout acceptance or product completion is established.

## Evidence hashes

Paths are relative to `../raw/autoscilab-02/`; values are file SHA-256.

| Artifact | SHA-256 |
| --- | --- |
| structured/frozen.json | `40b491b27d23cd3d681d1b79c0fa40cd31d2361a389cac4095f2477c8ea4c185` |
| structured/measurement.json | `2a31c70d15f1885dbad1d8cbc0f454539fc89f5dfe86d3380fd6b72d40b93eb8` |
| structured/report.json | `45e5e6450ff150ce4ccae548f420cdae73877ca7ffd6c2f9b8d0891e53b13afd` |
| consistency/frozen.json | `0bfe83cd94da7b02d93339a9fa011e1ce918607564007b3b01818bf9d58e04a3` |
| consistency/measurement.json | `1d680f869379d988f07ed60b49c3967b6af2232d593c138aa0184c0d6e5acf7f` |
| consistency/report.json | `06b5ac8c89ecf0ec0382f0fdce0fa9a4d42d836e5d084736fb066c3e9de81cc8` |
| engine/final_result.json | `0ffce24c04470bf8672e9e93ac8f8de6c9dc957cde4e6d12b4423ae556fd4aaa` |
| engine/history.jsonl | `d8bbfc72f12ef1b3bf0a834ec37558385db69171ab23ce31feb76d2e30d58d0c` |
| engine/observations.json | `c12f7fcdf5c2fcb6ffa4cb17966d3ba6b5468f6cab3805e10752e9f954c30d0c` |
