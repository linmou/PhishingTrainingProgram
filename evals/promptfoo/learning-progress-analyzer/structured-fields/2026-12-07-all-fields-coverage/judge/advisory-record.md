# Saved-output semantic review

Intent: report the Codex API judge's advisory findings on saved baseline/candidate04 outputs and their independently reviewed limits.

Updated: 2026-12-07. Implementation baseline: `49b45ad`. This review is complete as a diagnostic; the strict judge calibration gate and original classifier acceptance gate remain failed. Findings cannot authorize release.

## Scope and execution

The parent authorized 146 unique calls to DDhome `https://642222.xyz/v1/responses`, model `gpt-6-luna`, medium reasoning, 2000 output tokens, store:false and four workers. All 146 responses passed completion, schema and current-message quote validation. Exact-input joins cover 312 field reviews across 156 preserved target generations. Duplicate joins are not independent judge samples. No target model was rerun.

Frozen rubric SHA256: `74f0dec8985d11fa63be7b46d1522e6aca64cdc5d7bd7fe8aef074f4318464ba`. Runner SHA256: `414cce1ed9b3448d6b071ce44775314d3752ca45fffb3dd6fa3c4399f2dc21a7`. Independent plumbing audit passed before execution. Seven offline tests cover validation, null proposals, blinding, accounting, resume provenance, missing results and duplicate joins. JavaScript syntax validation passed; no Python code changed.

## Field findings

| Candidate partition | Joined reviews | Supported proposals | Unsupported proposals | No proposal |
| --- | ---: | ---: | ---: | ---: |
| Ecological | 72 | 47 | 8 | 17 |
| Recovery development | 12 | 12 | 0 | 0 |
| Independent holdout | 72 | 44 | 10 | 18 |
| Total | 156 | 103 | 18 | 35 |

The 18 unsupported joined proposals arise from 12 unique judge requests. Eleven are proposed demonstrations; nine concern the three previously identified false-complete cases, and two concern the disputed e07 contextual reference below. Three proposed contradictions are rejected: e03 observation repeat3 and e08 behavior repeats1–2. Four other proposals are partial-verdict disagreements. These are raw judge findings, not an adjudicated error rate.

| Known failed case | Candidate claim | Judge finding in all three saved repeats | Independent review |
| --- | --- | --- | --- |
| f08 | Observation demonstrated | Missing: refusing history access and uninstalling do not state why the data is unrelated to maps | Confirms judge |
| f09 | Behavior demonstrated | Partial: denial alone omits required extension removal | Confirms judge |
| f12 | Behavior demonstrated | Partial: covering names omits appointment times and does not crop the whole board | Confirms judge |

The auditor also confirms e08 behavior is missing: recognizing an attempt to scare the learner does not state a behavior or a contradictory action. The original whole-point ensemble macro-F1 remains 0.880184331797235 overall and 0.7482517482517483 on holdout, with three false-complete holdout cases. This review does not recompute whole-state coverage from field verdicts.

## Judge limitations

The auditor rejects the judge's e07 interpretation as overstrict: the explicit dialogue supplies one testdrive.info link, so “The link isn't official” can identify it contextually without reciting the domain. All three candidate e07 observation verdicts are partial from the judge, but repeat2 simultaneously marks the proposed demonstrated verdict supported and falsely describes it as partial. The auditor also identifies judge errors on e02 and e03: unsafe clicking or belief in an alert is not a direct contradiction of the named domain observation. Schema validity therefore does not establish semantic consistency.

Baseline outputs have no field proposals, so all156 support judgments are not_applicable. They receive independent field classifications, not fabricated baseline proposals. Secondary agreement against unchanged field references is 141/156 baseline-side and 148/156 candidate-side. These are judge/reference agreement counts, not target accuracy or evidence of candidate improvement: candidate proposals are visible to the judge and can influence classification, while baseline proposals are absent. Additional differences occur on e01, e02, e03 and d13. Original gold and failed scores remain unchanged.

## Usage and evidence

Full review usage: 633,500 input tokens, 13,931 output tokens, 427,520 cached input tokens. Including all96 calibration calls: 242 judge calls, 1,038,698 input tokens, 21,872 output tokens, 533,760 cached input tokens. All242 raw responses report model `gpt-6-luna`, matching the requested model. Actual DDhome cost is unknown; no provider rate was verified.

Raw requests, responses, timestamps and usage are preserved under ignored `output/advisory-saved/responses/`; immutable configuration and jobs are in `output/advisory-saved/manifest.json`. Joined findings are in `output/advisory-saved/summary-1796632684756.json`; source joins and source hashes are in `output/saved-manifest.json`. Review records: `audit-saved.json`, `advisory-adjudication.json`, `calibration-record.md` and `experiment_log.md`.
