# Independent semantic judge preparation

Intent: review semantic field evidence in preserved candidate04 and unchanged-baseline outputs without regenerating either target or replacing frozen labels.

Updated: 2026-12-07. Source experiment final evidence commit: `777e425`. Status: prepared; connection/model confirmed, independent rubric audit and calibration execution pending.

The requesting user explicitly asked for a cheap Codex model API judge. The parent agent owns provider confirmation. The proposed model is `gpt-6-luna` with reasoning `low` and 2000 output tokens, but every connection/model parameter is explicit at the CLI. No endpoint, credentials or model are inferred. Current project examples configure DashScope; that configuration is not silently reused for this new judge.

The user subsequently selected the existing Codex/DDhome connection. The parent verified `GET https://642222.xyz/v1/models` returned HTTP200 and listed `gpt-6-luna`, and authorized at most24 calibration calls after independent rubric audit. Confirmed API root: `https://642222.xyz/v1`; credential variable: `DDHOME_API`; reasoning `low`, max_output_tokens2000, storefalse, default tier. Actual proxy pricing remains unknown. No calls are authorized against the prepared full saved-output set until calibration passes and the parent reviews it.

## Measurement and blinding

The rubric assesses the semantic sufficiency of one current learning field and whether a supplied field assessment is justified. Input includes complete learning fields, field under review, focal learner words, role-attributed dialogue, current progress status, and the proposed assessment when one exists. It excludes gold labels, case IDs, target model, variant, earlier metric values, auditor verdicts and stored proof verdicts. The proposed output format itself may reveal whether a field judgment exists; absence is preserved rather than inventing baseline field decisions.

The unchanged baseline emits whole-point events, not field judgments. Judge its current evidence independently with proposed_assessment=null; preserve the raw baseline event in private provenance. Compare its preserved whole-point decision with coverage derived separately from the judge's field evidence and prior-state/lifecycle rules. Candidate judgments receive both independent field classification and supported/unsupported review. Never equate an absent baseline field verdict with a missing learner field. This asymmetry is explicit and baseline assessment-support rates are not compared with candidate rates.

All exact duplicate judge inputs may share one response after SHA256 equality verification; every source generation keeps a join record. This saves calls without claiming duplicate observations are independent. Full review is a separate authorized phase after successful calibration. Original target labels, thresholds, scores, and failed release verdict remain unchanged. Judge disagreements are evidence for adjudication, not automatic relabeling.

## Calibration gate

First execution, reasoning `low`: 24/24 valid JSON, 23/24 supported/unsupported judgments correct, 21/24 field verdicts correct. The frozen gate failed, so no full saved-output review ran. The parent authorized a controlled 24-call comparison at reasoning `medium` only after independent confirmation that the mismatches are genuine judge errors. This changes effort alone: same model, rubric, cases, schema, output limit and provider. Low results remain immutable. A second failure must be reported before any additional calls.

Independent author `/root/coverage_schema_review` wrote 12 cases before reading the judge rubric, six supported and six unsupported, with missing/partial/demonstrated/contradiction references. SHA256 of `calibration.json`: `41e13300aad7909c66ed81a79f44d5b9e8663dff7d5686705a1c64d1b358fccc`. Expected judgments and rationales stay outside model_input.

Run two independent judge responses per calibration case: maximum 24 calls, no retries, no best-run selection. Required: 24/24 schema-valid responses, 24/24 correct supported/unsupported decisions and current-field classifications. This deliberately strict gate checks the specific hard boundaries before using a cheap judge as evidence. Any error or mismatch blocks the full saved-output review and returns the raw failure to the parent. Calibration is small and does not establish general judge reliability. Later changes to model, rubric, parameters or schema require a new frozen calibration.

## Execution and preservation

Responses API uses `text.format` JSON schema, `store:false`, explicit reasoning and output limit. The harness validates completion, refusal, schema, quote attribution, and a request hash on resume. Failures remain saved; no automatic provider fallback. CLI `num_workers` accepts1–4. Full request/response bodies, timestamps, usage and frozen rubric/schema/input settings are stored under ignored `output/`. The first run writes a new immutable manifest; reruns require exact manifest equality and reuse existing responses.

From this directory, after confirmed provider configuration:

```sh
rtk node judge.cjs calibrate output/calibration-01 --base-url CONFIRMED_API_ROOT --model CONFIRMED_MODEL --api-key-env CONFIRMED_KEY_VARIABLE --reasoning-effort low --max-output-tokens 2000 --num_workers 4
```

`--base-url` is the API root to which `/responses` is appended (for official OpenAI, include `/v1`). No API key is printed or placed in artifacts. Optional pricing requires all three explicit per-million rates (input, cached input, output), a currency and a verified source URL. Without those, cost is unknown and usage is still recorded. Official OpenAI pricing does not establish a third-party proxy's bill.

Official request reference: https://developers.openai.com/api/docs/guides/structured-outputs . The parent verified official model support/pricing; actual proxy availability and price remain unverified. The experiment log is maintained by experiment-log-writer before execution.
